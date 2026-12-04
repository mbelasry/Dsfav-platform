import { Card } from "@/components/ui/card";
import { formatDecimal, formatGrams } from "../model/format";
import type { BaselineFeatures, FollowUpAction, SessionView } from "../model/types";
import { FollowUpButton } from "./follow-up-button";

export interface SynthesisCardProps {
  idPseudo: string;
  baseline: BaselineFeatures | null;
  latest: SessionView | null;
  canFollowUp: boolean;
  onRecordIntent?: FollowUpAction;
  className?: string;
}

export function SynthesisCard({
  idPseudo,
  baseline,
  latest,
  canFollowUp,
  onRecordIntent,
  className = "",
}: SynthesisCardProps) {
  const showFollowUp =
    canFollowUp &&
    latest !== null &&
    latest.status !== "REJECTED_QUALITY" &&
    onRecordIntent !== undefined;

  return (
    <Card variant="dark" className={`space-y-4 ${className}`}>
      <h2 className="text-[13px] font-medium tracking-wide text-white/70">Synthèse du signal</h2>

      {latest ? (
        latest.thrillAnalysis ? (
          <ul className="space-y-1.5 text-sm text-white/90">
            <li className="font-tabular">
              Centroïde spectral{" "}
              {formatDecimal(latest.thrillAnalysis.summary.centroide_hz.mean, 1)} Hz
              {latest.peakFreqHz !== null
                ? ` · pic ${formatDecimal(latest.peakFreqHz, 0)} Hz`
                : ""}
            </li>
            <li className="font-tabular">
              RMS centré {formatDecimal(latest.thrillAnalysis.summary.rms.mean, 4)} m/s²
              {latest.rmsG !== null
                ? ` (${formatDecimal(latest.rmsG, latest.rmsG > 0 && latest.rmsG < 0.01 ? 4 : 3)} g)`
                : ""}
            </li>
            <li className="font-tabular">
              Crête-à-crête{" "}
              {formatDecimal(latest.thrillAnalysis.summary.peak_to_peak.mean, 4)} m/s² · Kurtosis{" "}
              {formatDecimal(latest.thrillAnalysis.summary.kurtosis.mean, 2)}
            </li>
            <li className="font-tabular">
              Durée analysée {formatDecimal(latest.thrillAnalysis.duration_s, 1)} s (Fe{" "}
              {latest.thrillAnalysis.fs_hz} Hz)
            </li>
          </ul>
        ) : (
          <ul className="space-y-1.5 text-sm text-white/90">
            {latest.peakFreqHz !== null ? (
              <li>
                Pic de fréquence{" "}
                {baseline ? `${formatDecimal(baseline.peakFreqHz, 0)} → ` : ""}
                {formatDecimal(latest.peakFreqHz, 0)} Hz
              </li>
            ) : null}
            {latest.rmsG !== null ? (
              <li>
                RMS {baseline ? `${formatGrams(baseline.rmsG)} → ` : ""}
                {formatGrams(latest.rmsG)}
                {latest.avgPressureKpa !== null
                  ? ` · appui moyen ${formatDecimal(latest.avgPressureKpa, 1)} kPa`
                  : ""}
              </li>
            ) : null}
            {latest.cleanDurationSec !== null ? (
              <li>Durée propre {formatDecimal(latest.cleanDurationSec, 1)} s</li>
            ) : null}
          </ul>
        )
      ) : (
        <p className="text-sm text-white/70">Aucune mesure exploitable pour ce patient.</p>
      )}

      {latest?.isUnusualEvolution && latest.explanation ? (
        <p className="rounded-[16px] bg-white/10 p-3 text-sm leading-relaxed text-white">
          {latest.explanation}
        </p>
      ) : null}

      {showFollowUp && latest && onRecordIntent ? (
        <FollowUpButton
          idPseudo={idPseudo}
          measurementId={latest.measurementId}
          onRecordIntent={onRecordIntent}
        />
      ) : null}
    </Card>
  );
}
