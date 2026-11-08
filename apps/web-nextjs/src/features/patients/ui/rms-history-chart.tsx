import { Card } from "@/components/ui/card";
import { PillBars, type PillBarItem } from "@/components/ui/pill-bars";
import { formatGrams, formatSessionDate } from "../model/format";
import type { BaselineFeatures, SessionView } from "../model/types";

export interface RmsHistoryChartProps {
  sessions: SessionView[];
  baseline: BaselineFeatures | null;
  className?: string;
}

const ALERT_COLOR = "#7A5200";
const SERIES_COLOR = "#2B7A6F";

export function RmsHistoryChart({ sessions, baseline, className = "" }: RmsHistoryChartProps) {
  const rows = sessions.filter((session) => session.rmsG !== null).slice(-8);

  if (rows.length === 0) return null;

  const lastIndex = rows.length - 1;
  const items: PillBarItem[] = rows.map((session, index) => {
    const isLast = index === lastIndex;
    const isAlert = isLast && session.status === "UNUSUAL_EVOLUTION";

    return {
      id: session.measurementId,
      label: formatSessionDate(session.recordedAt)?.split(" ")[0] ?? `S${index + 1}`,
      value: session.rmsG as number,
      isSelected: isLast,
      color: isAlert ? ALERT_COLOR : SERIES_COLOR,
      displayValue: isLast ? formatGrams(session.rmsG as number) : undefined,
    };
  });

  const threshold = baseline
    ? { value: baseline.rmsG, label: `Baseline ${formatGrams(baseline.rmsG)}` }
    : undefined;

  return (
    <Card className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[13px] font-medium tracking-wide text-text-label">RMS par séance</h2>
        <div className="flex items-center gap-4 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-text-muted/40 bg-hairline" />
            Baseline
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-primary" />
            Séance
          </span>
        </div>
      </div>

      <PillBars items={items} threshold={threshold} unit="g" />

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-text-secondary" aria-label="Valeurs RMS par séance">
          <caption className="sr-only">Valeurs représentées dans le graphique RMS</caption>
          <thead>
            <tr>
              <th scope="col" className="py-1 pr-3 font-medium">Séance</th>
              <th scope="col" className="py-1 pr-3 font-medium">Date</th>
              <th scope="col" className="py-1 text-right font-medium">RMS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((session, index) => (
              <tr key={session.measurementId} className="border-t border-hairline">
                <th scope="row" className="py-1 pr-3 font-normal">{`S${index + 1}`}</th>
                <td className="py-1 pr-3">{formatSessionDate(session.recordedAt) ?? "Date inconnue"}</td>
                <td className="py-1 text-right">{formatGrams(session.rmsG as number)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
