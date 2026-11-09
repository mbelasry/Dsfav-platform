import { MetricCard } from "@/components/ui/metric-card";
import { Sparkline } from "@/components/charts/chart-primitives";
import { formatDecimal, formatSignedPercent } from "../model/format";
import type { BaselineFeatures, SessionView } from "../model/types";

export interface MetricsGridProps {
  session: SessionView | null;
  sessions?: SessionView[];
  baseline: BaselineFeatures | null;
  className?: string;
}

export function MetricsGrid({
  session,
  sessions = [],
  baseline,
  className = "",
}: MetricsGridProps) {
  // Extract historical values for sparklines
  const rmsValues = sessions
    .map((s) => s.rmsG)
    .filter((v): v is number => typeof v === "number");
  const freqValues = sessions
    .map((s) => s.peakFreqHz)
    .filter((v): v is number => typeof v === "number");
  const pressureValues = sessions
    .map((s) => s.avgPressureKpa)
    .filter((v): v is number => typeof v === "number");
  const artifactValues = sessions
    .map((s) => s.artifactPct)
    .filter((v): v is number => typeof v === "number");

  // 1. RMS Delta vs baseline
  const rmsDelta =
    session?.rmsG !== null && session?.rmsG !== undefined && baseline !== null && baseline.rmsG > 0
      ? ((session.rmsG - baseline.rmsG) / baseline.rmsG) * 100
      : null;

  const rmsDeltaProps =
    rmsDelta === null
      ? undefined
      : {
          text: `${rmsDelta >= 0 ? "↑" : "↓"} ${formatSignedPercent(rmsDelta)} vs réf.`,
          type: (rmsDelta < -30 ? "negative" : rmsDelta > 30 ? "warning" : "neutral") as
            | "negative"
            | "warning"
            | "neutral",
        };

  // 2. Pic spectral Delta vs baseline
  const freqDelta =
    session?.peakFreqHz !== null && session?.peakFreqHz !== undefined && baseline?.peakFreqHz
      ? session.peakFreqHz - baseline.peakFreqHz
      : null;

  const freqDeltaProps =
    freqDelta === null
      ? undefined
      : {
          text: `${freqDelta >= 0 ? "↑" : "↓"} ${freqDelta > 0 ? "+" : ""}${Math.round(freqDelta)} Hz vs réf.`,
          type: (Math.abs(freqDelta) > 40 ? "warning" : "neutral") as "warning" | "neutral",
        };

  // 3. Appui moyen indicator
  const pressureDeltaProps =
    session?.avgPressureKpa !== null && session?.avgPressureKpa !== undefined
      ? {
          text:
            session.avgPressureKpa >= 3.0 && session.avgPressureKpa <= 8.5
              ? "✓ Cible 3,0-8,5 kPa"
              : session.avgPressureKpa < 2.5
                ? "↓ Insuffisant (< 2,5)"
                : "↑ Élevé (> 8,5)",
          type: (session.avgPressureKpa >= 3.0 && session.avgPressureKpa <= 8.5
            ? "positive"
            : session.avgPressureKpa < 2.5
              ? "negative"
              : "warning") as "positive" | "negative" | "warning",
        }
      : undefined;

  // 4. Artéfacts indicator
  const artifactDeltaProps =
    session?.artifactPct !== null && session?.artifactPct !== undefined
      ? {
          text:
            session.artifactPct <= 10.0
              ? "✓ Conforme (≤ 10 %)"
              : "↑ Artéfacts élevés",
          type: (session.artifactPct <= 10.0 ? "positive" : "warning") as "positive" | "warning",
        }
      : undefined;

  return (
    <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${className}`}>
      <MetricCard
        label="Énergie RMS"
        value={session?.rmsG !== null && session?.rmsG !== undefined ? formatDecimal(session.rmsG, 3) : "—"}
        unit={session?.rmsG !== null && session?.rmsG !== undefined ? "g" : undefined}
        delta={rmsDeltaProps}
        sparkline={
          rmsValues.length > 1 ? (
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Historique</span>
              <Sparkline values={rmsValues} color="#2B7A6F" label="Évolution RMS" />
            </div>
          ) : undefined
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
        delta={freqDeltaProps}
        caption="Fréquence dominante (Welch)"
        sparkline={
          freqValues.length > 1 ? (
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Historique</span>
              <Sparkline values={freqValues} color="#F4C752" label="Évolution pic spectral" />
            </div>
          ) : undefined
        }
      />
      <MetricCard
        label="Appui moyen"
        value={
          session?.avgPressureKpa !== null && session?.avgPressureKpa !== undefined
            ? formatDecimal(session.avgPressureKpa, 1)
            : "—"
        }
        unit={session?.avgPressureKpa !== null && session?.avgPressureKpa !== undefined ? "kPa" : undefined}
        delta={pressureDeltaProps}
        caption="Pression mesurée au capteur"
        sparkline={
          pressureValues.length > 1 ? (
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Historique</span>
              <Sparkline values={pressureValues} color="#23A26D" label="Évolution appui moyen" />
            </div>
          ) : undefined
        }
      />
      <MetricCard
        label="Artéfacts"
        value={
          session?.artifactPct !== null && session?.artifactPct !== undefined
            ? formatDecimal(session.artifactPct, 1)
            : "—"
        }
        unit={session?.artifactPct !== null && session?.artifactPct !== undefined ? "%" : undefined}
        delta={artifactDeltaProps}
        caption="de la durée d’acquisition"
        sparkline={
          artifactValues.length > 1 ? (
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Historique</span>
              <Sparkline values={artifactValues} color="#6F6CF2" label="Évolution artéfacts" />
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
