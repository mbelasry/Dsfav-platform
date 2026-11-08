"use client";

import { useMemo, useState } from "react";
import type { components } from "@dsfav/shared-types";
import { PageTitle } from "@/components/shell/page-title";

export type AuditViewRow = components["schemas"]["AuditEventSummary"];
export type UserViewRow = components["schemas"]["AdminUserSummary"];

export function AuditLogPage({ rows, unavailable = false }: { rows: AuditViewRow[]; unavailable?: boolean }) {
  const [action, setAction] = useState("");
  const [entity, setEntity] = useState("");
  const [entityId, setEntityId] = useState("");
  const [date, setDate] = useState("");
  const filteredRows = useMemo(() => rows.filter((row) =>
    (!action || row.action === action) && (!entity || row.entity === entity) && (!entityId || row.entityId === entityId) && (!date || row.at.startsWith(date))), [rows, action, entity, entityId, date]);

  return (
    <section className="space-y-6">
      <PageTitle first="Journal d’audit" subtitle="Consultation des événements de sécurité et de configuration." />
      <div className="flex flex-wrap gap-3" aria-label="Filtres du journal d’audit">
        <label className="space-y-1 text-sm"><span>Action</span><input className="block min-h-11 rounded-lg border border-hairline px-3" value={action} onChange={(event) => setAction(event.target.value)} /></label>
        <label className="space-y-1 text-sm"><span>Entité</span><input className="block min-h-11 rounded-lg border border-hairline px-3" value={entity} onChange={(event) => setEntity(event.target.value)} /></label>
        <label className="space-y-1 text-sm"><span>Identifiant d’entité</span><input className="block min-h-11 rounded-lg border border-hairline px-3" value={entityId} onChange={(event) => setEntityId(event.target.value)} /></label>
        <label className="space-y-1 text-sm"><span>Date</span><input className="block min-h-11 rounded-lg border border-hairline px-3" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      </div>
      <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-well text-text-secondary"><tr><th className="p-3">Action</th><th className="p-3">Entité</th><th className="p-3">Identifiant</th><th className="p-3">Profil acteur</th><th className="p-3">Date</th><th className="p-3">Modifications</th></tr></thead>
          <tbody>{filteredRows.map((row) => <tr key={row.id} className="border-t border-hairline"><td className="p-3">{row.action}</td><td className="p-3">{row.entity}</td><td className="p-3">{row.entityId ?? "—"}</td><td className="p-3">{row.actorRole}</td><td className="p-3">{row.at}</td><td className="p-3">{row.after ? Object.entries(row.after).map(([key, value]) => `${key}: ${value}`).join(" · ") : "—"}</td></tr>)}</tbody>
        </table>
        {filteredRows.length === 0 ? <p className="p-4 text-sm text-text-secondary">{unavailable ? "Journal d’audit indisponible." : "Aucun événement disponible pour ces filtres."}</p> : null}
      </div>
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
