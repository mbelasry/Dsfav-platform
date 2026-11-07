import Link from "next/link";
import { formatTime } from "@/features/patients/model/format";
import type { ApiQueueItem } from "../model/types";
import { QueueStatusPill } from "./queue-status-pill";

export interface QueueTableProps {
  queue: ApiQueueItem[];
}

export function QueueTable({ queue }: QueueTableProps) {
  if (queue.length === 0) {
    return (
      <p className="rounded-[20px] bg-well p-5 text-sm text-text-secondary">
        Aucune mesure aujourd’hui. Les patients apparaissent ici dès la première mesure.
      </p>
    );
  }

  const rows = [...queue].sort(
    (left, right) => new Date(left.recordedAt).getTime() - new Date(right.recordedAt).getTime(),
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <caption className="sr-only">Patients à examiner aujourd’hui</caption>
        <thead>
          <tr className="text-xs font-medium uppercase tracking-wide text-text-label">
            <th scope="col" className="pb-3 pr-4 font-medium">Heure</th>
            <th scope="col" className="pb-3 pr-4 font-medium">Patient</th>
            <th scope="col" className="pb-3 pr-4 font-medium">Statut</th>
            <th scope="col" className="pb-3 pr-4 font-medium">Appareil</th>
            <th scope="col" className="pb-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {rows.map((item) => (
            <tr key={item.measurementId}>
              <td className="py-3 pr-4 font-tabular text-sm text-text-secondary">
                {formatTime(item.recordedAt) ?? "—"}
              </td>
              <td className="py-3 pr-4 font-mono text-sm text-text-primary">
                {item.idPseudo ?? "Non rattaché"}
              </td>
              <td className="py-3 pr-4">
                <QueueStatusPill status={item.status} />
              </td>
              <td className="py-3 pr-4 font-mono text-xs text-text-secondary" title={item.deviceId}>
                {item.deviceId.slice(0, 8)}
              </td>
              <td className="py-3 text-sm">
                {item.idPseudo ? (
                  <Link
                    href={`/patients/${item.idPseudo}`}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Voir le dossier
                  </Link>
                ) : (
                  <span className="text-text-muted">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
