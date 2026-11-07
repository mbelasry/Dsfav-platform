import { Card } from "@/components/ui/card";
import { formatSessionDate } from "../model/format";
import type { SessionView } from "../model/types";
import { ReviewStatusPill } from "./review-status-pill";

export interface SessionsCardProps {
  sessions: SessionView[];
  className?: string;
}

export function SessionsCard({ sessions, className = "" }: SessionsCardProps) {
  const rows = [...sessions].reverse().slice(0, 6);

  return (
    <Card className={`space-y-3 ${className}`}>
      <h2 className="text-[13px] font-medium tracking-wide text-text-label">Séances</h2>

      {rows.length === 0 ? (
        <p className="text-sm text-text-secondary">Aucune séance enregistrée.</p>
      ) : (
        <ol className="space-y-3">
          {rows.map((session) => (
            <li key={session.measurementId} className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-tabular text-sm text-text-primary">
                {formatSessionDate(session.recordedAt) ?? "Date inconnue"}
              </span>
              <ReviewStatusPill status={session.status} />
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
