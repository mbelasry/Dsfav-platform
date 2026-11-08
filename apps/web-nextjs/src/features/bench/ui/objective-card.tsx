import { Card } from "@/components/ui/card";
import { PillButton } from "@/components/ui/pill-button";
import {
  BENCH_BLIND_MESSAGE,
  BENCH_CAPTURE_REJECTED_FALLBACK,
  BENCH_EXPECTED_PROFILE_CALIBRATING,
  BENCH_NO_DATA,
  BENCH_SIMULATION_LINE,
  BENCH_TEACHING_SENTENCE,
  PERCEIVED_THRILL_LABELS,
} from "../model/constants";
import type {
  BenchObjectiveData,
  BenchSessionResult,
  BenchStep,
  PerceivedThrill,
} from "../model/types";

export interface ObjectiveCardProps {
  step: BenchStep;
  revealed: boolean;
  objective: BenchObjectiveData | null;
  result: BenchSessionResult | null;
  rejectionMessage: string | null;
  onRestartCapture: () => void;
}

function formatFr(value: number, digits: number): string {
  return value.toFixed(digits).replace(".", ",");
}

function expectedProfileText(expectedProfile: string | null | undefined): string {
  const trimmed = expectedProfile?.trim() ?? "";
  if (trimmed.length === 0 || /^(?:à|a)\s+calibrer$/i.test(trimmed)) {
    return BENCH_EXPECTED_PROFILE_CALIBRATING;
  }
  return PERCEIVED_THRILL_LABELS[trimmed as PerceivedThrill] ?? trimmed;
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[20px] bg-well p-4">
      <p className="text-[13px] font-medium text-text-label">{label}</p>
      <p className="mt-1 text-xl font-medium text-text-primary tabular-nums">{value}</p>
    </div>
  );
}

export function ObjectiveCard({
  step,
  revealed,
  objective,
  result,
  rejectionMessage,
  onRestartCapture,
}: ObjectiveCardProps) {
  if (rejectionMessage) {
    return (
      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-text-primary">Mesure objective</h2>
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-[20px] bg-critical-tint p-4 text-sm font-medium text-critical-text"
        >
          <p>{rejectionMessage || BENCH_CAPTURE_REJECTED_FALLBACK}</p>
          <PillButton type="button" variant="secondary" size="sm" onClick={onRestartCapture}>
            Recommencer la capture
          </PillButton>
        </div>
      </Card>
    );
  }

  if (!revealed) {
    return (
      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-text-primary">Mesure objective</h2>
        <div className="flex flex-col items-center justify-center gap-3 rounded-[20px] bg-well px-6 py-10 text-center">
          <svg
            className="h-8 w-8 text-text-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <p className="max-w-md text-sm font-medium text-text-secondary">
            {step === 2
              ? BENCH_BLIND_MESSAGE
              : "Lancez la révélation pour comparer la mesure à votre palpation."}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-text-primary">Mesure objective</h2>
        <span className="rounded-full bg-primary-tint px-3 py-1 text-xs font-medium text-primary">
          {BENCH_SIMULATION_LINE}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricTile
          label="RMS"
          value={typeof objective?.rmsG === "number" ? `${formatFr(objective.rmsG, 3)} g` : BENCH_NO_DATA}
        />
        <MetricTile
          label="Pic spectral"
          value={
            typeof objective?.peakFreqHz === "number"
              ? `${Math.round(objective.peakFreqHz)} Hz`
              : BENCH_NO_DATA
          }
        />
        <MetricTile
          label="Rapport HF/BF"
          value={
            typeof objective?.ratioHighLow === "number"
              ? formatFr(objective.ratioHighLow, 2)
              : BENCH_NO_DATA
          }
        />
      </div>

      <div className="rounded-[20px] bg-accent-tint p-4 text-sm text-text-secondary">
        <p className="font-medium text-text-primary">
          {`Profil attendu : ${expectedProfileText(result?.expectedProfile)}`}
        </p>
        <p className="mt-2">{BENCH_TEACHING_SENTENCE}</p>
      </div>
    </Card>
  );
}
