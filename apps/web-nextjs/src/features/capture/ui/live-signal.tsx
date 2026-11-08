"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type uPlot from "uplot";
import { CircleAlert } from "lucide-react";
import { PillButton } from "@/components/ui/pill-button";
import {
  type ClinicalPressureThresholds,
  CANONICAL_PRESSURE_THRESHOLDS,
} from "@/components/ui/pressure-gauge";
import type { CaptureFrame, CaptureStreamStatus } from "../model/types";
import { PRESSURE_STABLE_REQUIRED_SEC } from "../model/constants";

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export interface LiveSignalProps {
  status: CaptureStreamStatus;
  elapsedSec: number;
  targetDurationSec?: number;
  frames: CaptureFrame[];
  artifactIntervals?: Array<{ startSec: number; endSec: number }>;
  pressureKpa: number;
  pressureThresholds?: Partial<ClinicalPressureThresholds>;
  stablePressureSec?: number;
  attemptsCount?: number;
  isFrozen: boolean;
  onToggleFreeze: () => void;
  onStart: () => void;
  onStop: () => void;
  onRetry: () => void;
  className?: string;
}

export function LiveSignal({
  status,
  elapsedSec,
  targetDurationSec = 25.0,
  frames,
  artifactIntervals = [],
  pressureKpa,
  pressureThresholds,
  stablePressureSec = PRESSURE_STABLE_REQUIRED_SEC,
  attemptsCount = 1,
  isFrozen,
  onToggleFreeze,
  onStart,
  onStop,
  onRetry,
  className = "",
}: LiveSignalProps) {
  const plotHostRef = useRef<HTMLDivElement | null>(null);
  const plotRef = useRef<uPlot | null>(null);
  const framesRef = useRef(frames);
  const artifactIntervalsRef = useRef(artifactIntervals);
  const hasRealDataRef = useRef(frames.length > 0);
  const systemPrefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const minKpa = pressureThresholds?.pressureMinKpa ?? CANONICAL_PRESSURE_THRESHOLDS.pressureMinKpa;
  const lowKpa = pressureThresholds?.pressureLowKpa ?? CANONICAL_PRESSURE_THRESHOLDS.pressureLowKpa;
  const highKpa = pressureThresholds?.pressureHighKpa ?? CANONICAL_PRESSURE_THRESHOLDS.pressureHighKpa;
  const maxKpa = pressureThresholds?.pressureMaxKpa ?? CANONICAL_PRESSURE_THRESHOLDS.pressureMaxKpa;

  // Pressure boundary gate logic
  const isPressureTooLow = pressureKpa < minKpa;
  const isPressureTooHigh = pressureKpa > maxKpa;
  const isPressureBlocked = isPressureTooLow || isPressureTooHigh;
  const isPressureStable = stablePressureSec >= PRESSURE_STABLE_REQUIRED_SEC;
  const formattedStableSec = stablePressureSec.toFixed(1).replace(".", ",");

  useEffect(() => {
    framesRef.current = frames;
    artifactIntervalsRef.current = artifactIntervals;
    hasRealDataRef.current = frames.length > 0;
  }, [artifactIntervals, frames]);

  let disabledReasonText = "";
  if (isPressureTooLow) {
    disabledReasonText = `S’active à partir de ${minKpa.toFixed(1).replace(".", ",")} kPa · appui insuffisant`;
  } else if (isPressureTooHigh) {
    disabledReasonText = "Risque de compression · relâchez la pression (acquisition bloquée)";
  } else if (!isPressureStable) {
    disabledReasonText = `Maintenez un appui stable ${PRESSURE_STABLE_REQUIRED_SEC.toFixed(1).replace(".", ",")} s avant de démarrer (${formattedStableSec} s)`;
  }

  // uPlot owns the high-frequency drawing surface so incoming frames do not
  // require a React render for every plotted point.
  useEffect(() => {
    const host = plotHostRef.current;
    if (!host) return;
    let cancelled = false;
    let plot: uPlot | null = null;
    let resize: ResizeObserver | null = null;
    if (typeof window.matchMedia !== "function") {
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        value: () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }),
      });
    }
    void import("uplot").then(({ default: UPlot }) => {
    if (cancelled) return;
    const data: uPlot.AlignedData = [[], [], []];
    const options: uPlot.Options = {
      width: Math.max(240, host.clientWidth), height: 260,
      scales: { x: { time: false, range: [0, targetDurationSec] }, thrill: { range: [0, 1] }, motion: { range: [0, 1] } },
      axes: [
        { scale: "x", stroke: "#8A8FA3", grid: { show: false }, ticks: { show: false }, values: (_u, vals) => vals.map((value) => `${value} s`), splits: () => [0, 5, 10, 15, 20, 25].filter((value) => value <= targetDurationSec) },
        { scale: "thrill", show: false }, { scale: "motion", show: false },
      ],
      series: [{}, { label: "Thrill · ADXL355", scale: "thrill", stroke: "#2B7A6F", width: 2.2, points: { show: false } }, { label: "Mouvement du bras · LIS2DW12", scale: "motion", stroke: "#6F6CF2", width: 1.8, points: { show: false } }],
      padding: [10, 8, 0, 8], legend: { show: false }, cursor: { show: false },
      hooks: { drawClear: [(plot) => {
        const { ctx, bbox } = plot;
        ctx.save();
        ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(138, 143, 163, 0.45)"; ctx.lineWidth = 1;
        for (const yVal of [0.68, 0.22]) { const y = plot.valToPos(yVal, "thrill", true); ctx.beginPath(); ctx.moveTo(bbox.left, y); ctx.lineTo(bbox.left + bbox.width, y); ctx.stroke(); }
        for (const interval of hasRealDataRef.current ? artifactIntervalsRef.current : []) {
          const left = plot.valToPos(interval.startSec, "x", true);
          const right = plot.valToPos(interval.endSec, "x", true);
          ctx.save(); ctx.beginPath(); ctx.rect(left, bbox.top, right - left, bbox.height); ctx.clip();
          ctx.fillStyle = "rgba(111,108,242,0.12)"; ctx.fillRect(left, bbox.top, right - left, bbox.height);
          ctx.strokeStyle = "rgba(111,108,242,0.3)"; ctx.setLineDash([]);
          for (let x = left - bbox.height; x < right; x += 8) { ctx.beginPath(); ctx.moveTo(x, bbox.top + bbox.height); ctx.lineTo(x + bbox.height, bbox.top); ctx.stroke(); }
          ctx.restore();
        }
        ctx.restore();
      }] },
    };
    plot = new UPlot(options, data, host);
    plotRef.current = plot;
    if (framesRef.current.length > 0) {
      plot.setData([
        framesRef.current.map((frame) => frame.timestampSec),
        framesRef.current.map((frame) => 1 - (0.32 - frame.thrillValue * 220 / 260)),
        framesRef.current.map((frame) => 1 - (0.78 - frame.motionValue * 150 / 260)),
      ]);
    }
    resize = new ResizeObserver(() => plot?.setSize({ width: Math.max(240, host.clientWidth), height: 260 }));
    resize.observe(host);
    });
    return () => { cancelled = true; resize?.disconnect(); plot?.destroy(); plotRef.current = null; };
  }, [targetDurationSec]);

  useEffect(() => {
    if (isFrozen) return;
    const instance = plotRef.current;
    if (!instance) return;
    const xs = frames.map((frame) => frame.timestampSec);
    const thrill = frames.map((frame) => 1 - (0.32 - frame.thrillValue * 220 / 260));
    const motion = frames.map((frame) => 1 - (0.78 - frame.motionValue * 150 / 260));
    instance.setData([xs, thrill, motion]);
  }, [frames, isFrozen]);

  const formattedElapsed = elapsedSec.toFixed(1).replace(".", ",");
  const progressPct = Math.min(100, (elapsedSec / targetDurationSec) * 100);
  const artifactSeconds = artifactIntervals.reduce(
    (total, interval) => total + (interval.endSec - interval.startSec),
    0,
  );
  const formattedArtifactSeconds = artifactSeconds.toFixed(1).replace(".", ",");
  const firstArtifact = artifactIntervals[0];
  const artifactBadgeLeftPct = firstArtifact
    ? (((firstArtifact.startSec + firstArtifact.endSec) / 2) / targetDurationSec) * 100
    : 0;

  return (
    <div
      className={`bg-surface text-text-primary rounded-[28px] p-6 lg:p-7 flex flex-col justify-between shadow-[0_1px_2px_rgba(20,27,52,0.04)] space-y-4 ${className}`}
    >
      {/* Top row: Legends and Timer */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Legends */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <div className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" />
            <span className="text-text-primary">Thrill · ADXL355</span>
          </div>
          <div className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6F6CF2] shrink-0" />
            <span className="text-text-secondary">Mouvement du bras · LIS2DW12</span>
          </div>
        </div>

        {/* Big timer & progress */}
        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-1 font-tabular">
            <span className="text-3xl lg:text-4xl font-medium tracking-tight text-text-primary">
              {formattedElapsed}
            </span>
            <span className="text-sm font-normal text-text-muted">
              / {targetDurationSec.toFixed(1).replace(".", ",")} s
            </span>
          </div>
          <div className="w-24 sm:w-32 h-2.5 bg-hairline rounded-full overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-primary rounded-full transition-all duration-100"
            />
          </div>
        </div>
      </div>

      {/* Waveform tile */}
      <div className="relative bg-[#F5F6FA] rounded-[20px] p-2 min-h-[260px] flex items-center justify-center overflow-hidden">
        {(() => {
          const hasArtifact = frames.some((f) => f.isArtifact);
          const artifactSec = frames.filter((f) => f.isArtifact).length * 0.1;
          const artifactText = hasArtifact
            ? `Présence d'artéfacts de mouvement (${artifactSec.toFixed(1).replace(".", ",")} s).`
            : "Aucun artéfact.";
          const signalSummaryText = `Signal thrill et mouvement en direct. Durée : ${formattedElapsed} s sur ${targetDurationSec.toFixed(1).replace(".", ",")} s. Pression : ${pressureKpa.toFixed(1).replace(".", ",")} kPa. ${artifactText}`;

          return (
            <>
              <div
                ref={plotHostRef}
                role="img"
                className="w-full h-[260px] block"
                aria-label="Graphique des signaux thrill et mouvement"
                aria-describedby="signal-waveform-summary"
              >
                {signalSummaryText}
              </div>
              <div id="signal-waveform-summary" className="sr-only" aria-live="polite">
                {signalSummaryText}
              </div>
            </>
          );
        })()}

        {/* Artifact badge overlay, only once real artifact seconds are masked */}
        {firstArtifact ? (
          <div
            className="absolute top-4 -translate-x-1/2 pointer-events-none"
            style={{ left: `${artifactBadgeLeftPct}%` }}
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#4B47C9] shadow-sm border border-[#6F6CF2]/20">
              <span className="w-2 h-2 rounded-full bg-[#6F6CF2]" />
              Artéfact écarté · {formattedArtifactSeconds} s
            </span>
          </div>
        ) : null}

        {/* Reduced motion / pause toggle control */}
        <button
          type="button"
          onClick={onToggleFreeze}
          className="absolute bottom-3 right-3 text-xs text-text-muted bg-white/80 hover:bg-white px-2.5 py-1 rounded-full border border-hairline shadow-xs transition"
        >
          {isFrozen || systemPrefersReducedMotion ? "Reprendre le défilement" : "Figer l’affichage"}
        </button>

        {/* State c: Paused at lost pressure */}
        {status === "paused_pressure_lost" ? (
          <div className="absolute inset-0 bg-dark/20 backdrop-blur-[1px] flex items-center justify-center">
            <div className="bg-surface rounded-full px-5 py-2 text-xs font-semibold text-warning-text bg-warning-tint shadow-md flex items-center gap-2">
              <CircleAlert className="h-4 w-4" aria-hidden="true" />
              <span>Appui perdu · tentative {attemptsCount} sur 3</span>
            </div>
          </div>
        ) : null}
      </div>

      {/* Action buttons and pressure gate warnings */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        {/* Left side: status / warning text */}
        <div className="text-xs">
          {(isPressureBlocked || !isPressureStable) && status === "idle" ? (
            <span className={`font-semibold ${isPressureTooHigh ? "text-critical-text" : "text-warning-text"}`}>
              {disabledReasonText}
            </span>
          ) : (
            <span className="text-text-muted">
              Maintenez une pression stable entre {lowKpa.toFixed(1).replace(".", ",")} et {highKpa.toFixed(1).replace(".", ",")} kPa
            </span>
          )}
        </div>

        {/* Right side: Pill buttons */}
        <div className="flex items-center gap-3">
          {status === "capturing" ? (
            <>
              <PillButton variant="secondary" size="md" onClick={onRetry}>
                Recommencer
              </PillButton>
              <PillButton variant="primary" size="md" onClick={onStop}>
                Arrêter l’acquisition
              </PillButton>
            </>
          ) : (
            <PillButton
              variant="primary"
              size="md"
              disabled={isPressureBlocked || !isPressureStable}
              onClick={onStart}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                onStart();
              }}
            >
              Démarrer l’acquisition
            </PillButton>
          )}
        </div>
      </div>
    </div>
  );
}
