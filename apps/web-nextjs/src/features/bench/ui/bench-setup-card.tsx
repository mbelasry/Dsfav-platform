import { Card } from "@/components/ui/card";
import { PillButton } from "@/components/ui/pill-button";
import {
  BENCH_CLAMP_OPTIONS,
  BENCH_FLOW_MAX_ML_MIN,
  BENCH_FLOW_MIN_ML_MIN,
  BENCH_FLOW_STEP_ML_MIN,
} from "../model/constants";
import type { BenchSetup, ClampStenosisPct } from "../model/types";

export interface BenchSetupCardProps {
  setup: BenchSetup;
  onChange: (setup: BenchSetup) => void;
  locked: boolean;
  onInitialize: () => void;
  isInitializing: boolean;
}

export function BenchSetupCard({
  setup,
  onChange,
  locked,
  onInitialize,
  isInitializing,
}: BenchSetupCardProps) {
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-text-primary">Réglage du banc</h2>
        {locked ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-well px-3 py-1 text-xs font-medium text-text-secondary">
            <svg
              className="h-3.5 w-3.5"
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
            Réglage verrouillé
          </span>
        ) : null}
      </div>

      <div>
        <p className="text-[40px] font-medium leading-none text-text-primary tabular-nums">
          {setup.pumpFlowMlMin}
          <span className="ml-2 text-base font-medium text-text-muted">mL/min</span>
        </p>
        <label
          htmlFor="bench-flow"
          className="mt-4 block text-[13px] font-medium text-text-label"
        >
          Débit de la pompe (mL/min)
        </label>
        <input
          id="bench-flow"
          type="range"
          min={BENCH_FLOW_MIN_ML_MIN}
          max={BENCH_FLOW_MAX_ML_MIN}
          step={BENCH_FLOW_STEP_ML_MIN}
          value={setup.pumpFlowMlMin}
          disabled={locked}
          onChange={(event) =>
            onChange({ ...setup, pumpFlowMlMin: Number(event.target.value) })
          }
          className="mt-2 h-3 w-full cursor-pointer appearance-none rounded-full bg-well accent-primary disabled:cursor-not-allowed"
        />
        <div className="mt-1 flex justify-between text-xs text-text-muted">
          <span>{BENCH_FLOW_MIN_ML_MIN} mL/min</span>
          <span>{BENCH_FLOW_MAX_ML_MIN} mL/min</span>
        </div>
      </div>

      <fieldset disabled={locked}>
        <legend className="text-[13px] font-medium text-text-label">
          Rétrécissement contrôlé
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {BENCH_CLAMP_OPTIONS.map((pct: ClampStenosisPct) => {
            const selected = setup.clampStenosisPct === pct;
            return (
              <button
                key={pct}
                type="button"
                aria-pressed={selected}
                disabled={locked}
                onClick={() => onChange({ ...setup, clampStenosisPct: pct })}
                className={`min-h-[44px] rounded-full px-4 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed ${
                  selected
                    ? "bg-primary text-white"
                    : "bg-well text-text-secondary hover:bg-hairline"
                }`}
              >
                {pct} %
              </button>
            );
          })}
        </div>
      </fieldset>

      {!locked ? (
        <PillButton
          type="button"
          onClick={onInitialize}
          isLoading={isInitializing}
          className="self-start"
        >
          Initialiser le banc
        </PillButton>
      ) : null}
    </Card>
  );
}
