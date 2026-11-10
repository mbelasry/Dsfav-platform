"use client";

import { useMemo, useState } from "react";
import type { components } from "@dsfav/shared-types";
import { PageTitle } from "@/components/shell/page-title";

export type AuditViewRow = components["schemas"]["AuditEventSummary"];
export type UserViewRow = components["schemas"]["AdminUserSummary"];

export function AuditLogPage({
  rows = [],
  unavailable = false,
  nextCursor = null,
  onLoadMore,
}: {
  rows?: AuditViewRow[];
  unavailable?: boolean;
  nextCursor?: string | null;
  onLoadMore?: (cursor: string) => Promise<{ items: AuditViewRow[]; nextCursor: string | null }>;
}) {
  const [items, setItems] = useState<AuditViewRow[]>(rows);
  const [cursor, setCursor] = useState<string | null>(nextCursor);
  const [visibleCount, setVisibleCount] = useState<number>(50);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [entityId, setEntityId] = useState("");
  const [date, setDate] = useState("");

  const filteredRows = useMemo(
    () =>
      items.filter(
        (row) =>
          (!action || row.action.toLowerCase().includes(action.toLowerCase())) &&
          (!entity || row.entity.toLowerCase().includes(entity.toLowerCase())) &&
          (!entityId || (row.entityId && row.entityId.toLowerCase().includes(entityId.toLowerCase()))) &&
          (!date || row.at.startsWith(date)),
      ),
    [items, action, entity, entityId, date],
  );

  const displayedRows = useMemo(
    () => filteredRows.slice(0, visibleCount),
    [filteredRows, visibleCount],
  );

  const hasMore = visibleCount < filteredRows.length || (Boolean(cursor) && Boolean(onLoadMore));

  async function handleLoadMore() {
    if (visibleCount < filteredRows.length) {
      setVisibleCount((prev) => prev + 50);
      return;
    }
    if (cursor && onLoadMore) {
      setIsLoadingMore(true);
      try {
        const next = await onLoadMore(cursor);
        setItems((prev) => [...prev, ...next.items]);
        setCursor(next.nextCursor);
        setVisibleCount((prev) => prev + next.items.length);
      } finally {
        setIsLoadingMore(false);
      }
    }
  }

  return (
    <section className="space-y-6">
      <PageTitle first="Journal d’audit" subtitle="Consultation des événements de sécurité et de configuration." />
      <div className="flex flex-wrap gap-3" aria-label="Filtres du journal d’audit">
        <label className="space-y-1 text-sm"><span>Action</span><input className="block min-h-11 rounded-lg border border-hairline px-3" value={action} onChange={(event) => setAction(event.target.value)} /></label>
        <label className="space-y-1 text-sm"><span>Entité</span><input className="block min-h-11 rounded-lg border border-hairline px-3" value={entity} onChange={(event) => setEntity(event.target.value)} /></label>
        <label className="space-y-1 text-sm"><span>Identifiant d’entité</span><input className="block min-h-11 rounded-lg border border-hairline px-3" value={entityId} onChange={(event) => setEntityId(event.target.value)} /></label>
        <label className="space-y-1 text-sm"><span>Date</span><input className="block min-h-11 rounded-lg border border-hairline px-3" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      </div>

      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span data-testid="audit-count">
          {displayedRows.length} affiché{displayedRows.length > 1 ? "s" : ""} sur {filteredRows.length}
        </span>
        {cursor ? <span className="font-mono text-[11px] text-text-muted">Curseur actif</span> : null}
      </div>

      <div className="max-h-[2200px] overflow-y-auto overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-well text-text-secondary">
            <tr>
              <th className="p-3">Action</th>
              <th className="p-3">Entité</th>
              <th className="p-3">Identifiant</th>
              <th className="p-3">Profil acteur</th>
              <th className="p-3">Date</th>
              <th className="p-3">Modifications</th>
            </tr>
          </thead>
          <tbody>
            {displayedRows.map((row) => (
              <tr key={row.id} className="border-t border-hairline hover:bg-well/40">
                <td className="p-3 font-mono text-xs">{row.action}</td>
                <td className="p-3">{row.entity}</td>
                <td className="p-3 font-mono text-xs">{row.entityId ?? "—"}</td>
                <td className="p-3 font-mono text-xs">{row.actorRole}</td>
                <td className="p-3 font-tabular text-xs">{row.at}</td>
                <td className="p-3 text-xs">
                  {row.after
                    ? Object.entries(row.after)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(" · ")
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {displayedRows.length === 0 ? (
          <p className="p-4 text-sm text-text-secondary">
            {unavailable ? "Journal d’audit indisponible." : "Aucun événement disponible pour ces filtres."}
          </p>
        ) : null}
      </div>

      {hasMore ? (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => void handleLoadMore()}
            disabled={isLoadingMore}
            className="rounded-full border border-hairline bg-surface px-5 py-2 text-sm font-medium text-text-primary hover:bg-well disabled:opacity-50"
          >
            {isLoadingMore ? "Chargement…" : "Charger plus"}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function UserListPage({ rows, unavailable = false }: { rows: UserViewRow[]; unavailable?: boolean }) {
  return (
    <section className="space-y-6">
      <PageTitle first="Utilisateurs" subtitle="Rôle et état des comptes, sans données personnelles." />
      <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-well text-text-secondary"><tr><th className="p-3">Rôle</th><th className="p-3">État</th></tr></thead>
          <tbody>{rows.map((row, index) => <tr key={`${row.role}-${index}`} className="border-t border-hairline"><td className="p-3">{row.role}</td><td className="p-3">{row.status}</td></tr>)}</tbody>
        </table>
        {rows.length === 0 ? <p className="p-4 text-sm text-text-secondary">{unavailable ? "Liste des utilisateurs indisponible." : "Aucun compte disponible."}</p> : null}
      </div>
    </section>
  );
}
