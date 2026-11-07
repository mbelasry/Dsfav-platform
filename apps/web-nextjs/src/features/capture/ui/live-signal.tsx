"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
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

  let disabledReasonText = "";
  if (isPressureTooLow) {
    disabledReasonText = `S’active à partir de ${minKpa.toFixed(1).replace(".", ",")} kPa · appui insuffisant`;
  } else if (isPressureTooHigh) {
    disabledReasonText = "Risque de compression · relâchez la pression (acquisition bloquée)";
  } else if (!isPressureStable) {
    disabledReasonText = `Maintenez un appui stable ${PRESSURE_STABLE_REQUIRED_SEC.toFixed(1).replace(".", ",")} s avant de démarrer (${formattedStableSec} s)`;
  }

  // Canvas drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    function renderFrame() {
      if (!canvas || !ctx) return;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Background soft tile #F5F6FA is handled by CSS, canvas is transparent

      // Dotted horizontal center line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(138, 143, 163, 0.35)";
      ctx.lineWidth = 1;

      // Thrill zero line (top half)
      const thrillCenterY = height * 0.32;
      ctx.beginPath();
      ctx.moveTo(0, thrillCenterY);
      ctx.lineTo(width, thrillCenterY);
      ctx.stroke();

      // Motion zero line (bottom half)
      const motionCenterY = height * 0.78;
      ctx.beginPath();
      ctx.moveTo(0, motionCenterY);
      ctx.lineTo(width, motionCenterY);
      ctx.stroke();

      // Time ticks 0, 5, 10, 15, 20, 25 s
      ctx.fillStyle = "#8A8FA3";
      ctx.font = "11px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      const tickSeconds = [0, 5, 10, 15, 20, 25];
      for (const s of tickSeconds) {
        const x = (s / targetDurationSec) * width;
        ctx.beginPath();
        ctx.moveTo(x, height - 18);
        ctx.lineTo(x, height - 24);
        ctx.stroke();
        ctx.fillText(`${s} s`, x, height - 6);
      }
      ctx.restore();

      // Hatched periwinkle bands over the masked seconds reported by the API
      for (const interval of artifactIntervals) {
        const artStartX = (interval.startSec / targetDurationSec) * width;
        const artEndX = (interval.endSec / targetDurationSec) * width;
        const artWidth = Math.max(2, artEndX - artStartX);

        ctx.save();
        ctx.fillStyle = "rgba(111, 108, 242, 0.12)";
        ctx.fillRect(artStartX, 10, artWidth, height - 40);

        // Diagonal hatching inside artifact band
        ctx.strokeStyle = "rgba(111, 108, 242, 0.28)";
        ctx.lineWidth = 1.5;
        const step = 8;
        for (let x = artStartX - height; x < artEndX; x += step) {
          ctx.beginPath();
          ctx.moveTo(Math.max(artStartX, x), 10);
          ctx.lineTo(Math.min(artEndX, x + height), height - 30);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw thrill trace (Teal #2B7A6F)
      if (frames.length > 0) {
        ctx.save();
        ctx.strokeStyle = "#2B7A6F";
        ctx.lineWidth = 2.2;
        ctx.lineJoin = "round";
        ctx.beginPath();

        for (let i = 0; i < frames.length; i++) {
          const f = frames[i];
          const x = (f.timestampSec / targetDurationSec) * width;
          // Thrill scale: thrill amplitude ~0.2g maps to ~40px
          const y = thrillCenterY - f.thrillValue * 220;
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.restore();

        // Draw motion trace (Periwinkle #6F6CF2)
        ctx.save();
        ctx.strokeStyle = "#6F6CF2";
        ctx.lineWidth = 1.8;
        ctx.lineJoin = "round";
        ctx.beginPath();

        for (let i = 0; i < frames.length; i++) {
          const f = frames[i];
          const x = (f.timestampSec / targetDurationSec) * width;
          // Motion scale
          const y = motionCenterY - f.motionValue * 150;
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      if (!isFrozen && !systemPrefersReducedMotion && status === "capturing") {
        animId = requestAnimationFrame(renderFrame);
      }
    }

    renderFrame();

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [artifactIntervals, frames, isFrozen, status, systemPrefersReducedMotion, targetDurationSec]);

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
              <canvas
                ref={canvasRef}
                width={760}
                height={260}
                role="img"
                className="w-full h-[260px] block"
                aria-label="Graphique des signaux thrill et mouvement"
                aria-describedby="signal-waveform-summary"
              >
                {signalSummaryText}
              </canvas>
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
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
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
            >
              Démarrer l’acquisition
            </PillButton>
          )}
        </div>
      </div>
    </div>
  );
}
