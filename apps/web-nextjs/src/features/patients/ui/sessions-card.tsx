"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { formatSessionDate } from "../model/format";
import type { SessionView } from "../model/types";
import { ReviewStatusPill } from "./review-status-pill";

export interface SessionsCardProps {
  sessions: SessionView[];
  className?: string;
}

export function SessionsCard({ sessions, className = "" }: SessionsCardProps) {
  const [expanded, setExpanded] = useState(false);

  // Newest first
  const rows = [...sessions].reverse();
  const visibleRows = expanded ? rows : rows.slice(0, 10);
  const total = rows.length;

  return (
    <Card className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-medium tracking-wide text-text-label">Séances</h2>
        <span className="text-xs text-text-muted">{total} au total</span>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-text-secondary">Aucune séance enregistrée.</p>
      ) : (
        <>
          <ol className="space-y-3">
            {visibleRows.map((session) => (
              <li key={session.measurementId} className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline/60 pb-2">
                <span className="font-tabular text-sm text-text-primary">
                  {formatSessionDate(session.recordedAt) ?? "Date inconnue"}
                </span>
                <ReviewStatusPill status={session.status} />
              </li>
            ))}
          </ol>

          {total > 10 ? (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="mt-2 text-xs font-medium text-primary hover:underline inline-flex items-center gap-1 focus:outline-hidden"
            >
              {expanded ? "Réduire l’affichage" : `Voir les ${total} séances`}
            </button>
          ) : null}
        </>
      )}
    </Card>
  );
}
