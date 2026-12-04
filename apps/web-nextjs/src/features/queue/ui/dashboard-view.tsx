import Link from "next/link";
import { Disclaimer } from "@/components/shared/disclaimer";
import { Card } from "@/components/ui/card";
import { formatSessionDate } from "@/features/patients/model/format";
import type { ApiQueueItem } from "../model/types";
import { QueueBoard } from "./queue-board";

export interface DashboardViewProps {
  queue: ApiQueueItem[];
  unavailable?: boolean;
  canCapture?: boolean;
  externalSummary?: {
    connected: boolean;
    recordingsCount: number;
    latestAt: string | null;
  } | null;
}

export function DashboardView({
  queue,
  unavailable = false,
  canCapture = true,
  externalSummary = null,
}: DashboardViewProps) {
  const latestFavDate = externalSummary?.latestAt ? formatSessionDate(externalSummary.latestAt) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {externalSummary ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${
                externalSummary.connected
                  ? "bg-normal-tint text-normal-text"
                  : "bg-warning-tint text-warning-text"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  externalSummary.connected ? "bg-normal-text" : "bg-warning-text"
                }`}
                aria-hidden="true"
              />
              {externalSummary.connected ? "Capteur FAV-ESP32-01 connecté" : "Capteur FAV-ESP32-01 hors ligne"}
            </span>
            {latestFavDate ? (
              <span className="text-text-secondary">
                Dernière acquisition serveur : {latestFavDate}
              </span>
            ) : null}
          </div>
        ) : (
          <span />
        )}

        <div className="flex flex-wrap items-center gap-2">
          {canCapture ? (
            <Link
              href="/capture"
              className="min-h-10 inline-flex items-center rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              Nouvelle acquisition
            </Link>
          ) : null}
          <Link
            href="/patients"
            className="min-h-10 inline-flex items-center rounded-full border border-hairline bg-surface px-4 py-2 text-xs font-medium text-text-primary hover:bg-well transition-colors whitespace-nowrap"
          >
            Tous les patients
          </Link>
        </div>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-medium tracking-wide text-text-label">
            Séances du jour
          </h2>
          <span className="text-xs text-text-muted font-tabular">
            {queue.length} mesure{queue.length > 1 ? "s" : ""}
          </span>
        </div>

        {unavailable ? (
          <div className="space-y-2 rounded-[20px] bg-well p-5">
            <p className="text-sm text-text-primary">Le tableau n’a pas pu être chargé.</p>
            <Link href="/dashboard" className="text-sm font-medium text-primary underline underline-offset-4">
              Réessayer
            </Link>
          </div>
        ) : (
          <QueueBoard queue={queue} />
        )}
      </Card>

      <div className="pt-2">
        <Disclaimer />
      </div>
    </div>
  );
}
