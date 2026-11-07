import { MetricCard } from "@/components/ui/metric-card";
import { formatDecimal, formatSignedPercent } from "../model/format";
import type { BaselineFeatures, SessionView } from "../model/types";

export interface MetricsGridProps {
  session: SessionView | null;
  baseline: BaselineFeatures | null;
  className?: string;
}

export function MetricsGrid({ session, baseline, className = "" }: MetricsGridProps) {
  const rmsDelta =
    session?.rmsG !== null && session?.rmsG !== undefined && baseline !== null && baseline.rmsG > 0
      ? ((session.rmsG - baseline.rmsG) / baseline.rmsG) * 100
      : null;

  return (
    <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${className}`}>
      <MetricCard
        label="Énergie RMS"
        value={session?.rmsG !== null && session?.rmsG !== undefined ? formatDecimal(session.rmsG, 3) : "—"}
        unit={session?.rmsG !== null && session?.rmsG !== undefined ? "g" : undefined}
        delta={
          rmsDelta === null
            ? undefined
            : { text: formatSignedPercent(rmsDelta), type: "neutral" }
        }
      />
      <MetricCard
        label="Pic spectral"
        value={
          session?.peakFreqHz !== null && session?.peakFreqHz !== undefined
            ? formatDecimal(session.peakFreqHz, 0)
            : "—"
        }
        unit={session?.peakFreqHz !== null && session?.peakFreqHz !== undefined ? "Hz" : undefined}
        caption="Fréquence dominante (Welch)"
      />
      <MetricCard
        label="Appui moyen"
        value={
          session?.avgPressureKpa !== null && session?.avgPressureKpa !== undefined
            ? formatDecimal(session.avgPressureKpa, 1)
            : "—"
        }
        unit={session?.avgPressureKpa !== null && session?.avgPressureKpa !== undefined ? "kPa" : undefined}
        caption="Pression mesurée au capteur"
      />
      <MetricCard
        label="Artéfacts"
        value={
          session?.artifactPct !== null && session?.artifactPct !== undefined
            ? formatDecimal(session.artifactPct, 1)
            : "—"
        }
        unit={session?.artifactPct !== null && session?.artifactPct !== undefined ? "%" : undefined}
        caption="de la durée d’acquisition"
      />
    </div>
  );
}
