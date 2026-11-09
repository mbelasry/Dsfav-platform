"use client";

import { useId } from "react";

export interface SpectrogramProps {
  matrix?: number[][] | null;
  durationSec?: number;
  maxFreqHz?: number;
  dominantFreqHz?: number | null;
  height?: number;
  compact?: boolean;
  title?: string;
  className?: string;
}

function energyToColor(norm: number): string {
  const clamped = Math.max(0, Math.min(1, norm));
  // Colormap: dark navy (#141B34) -> teal (#2B7A6F) -> cyan (#3CC4E4) -> mustard (#F4C752) -> coral (#E5484D)
  if (clamped < 0.25) {
    const t = clamped / 0.25;
    const r = Math.round(20 + t * (43 - 20));
    const g = Math.round(27 + t * (122 - 27));
    const b = Math.round(52 + t * (111 - 52));
    return `rgb(${r}, ${g}, ${b})`;
  } else if (clamped < 0.5) {
    const t = (clamped - 0.25) / 0.25;
    const r = Math.round(43 + t * (60 - 43));
    const g = Math.round(122 + t * (196 - 122));
    const b = Math.round(111 + t * (228 - 111));
    return `rgb(${r}, ${g}, ${b})`;
  } else if (clamped < 0.75) {
    const t = (clamped - 0.5) / 0.25;
    const r = Math.round(60 + t * (244 - 60));
    const g = Math.round(196 + t * (199 - 196));
    const b = Math.round(228 + t * (82 - 228));
    return `rgb(${r}, ${g}, ${b})`;
  } else {
    const t = (clamped - 0.75) / 0.25;
    const r = Math.round(244 + t * (229 - 244));
    const g = Math.round(199 + t * (72 - 199));
    const b = Math.round(82 + t * (77 - 82));
    return `rgb(${r}, ${g}, ${b})`;
  }
}

export function Spectrogram({
  matrix,
  durationSec = 25,
  maxFreqHz = 400,
  dominantFreqHz,
  height = 180,
  compact = false,
  title = "Spectrogramme (temps / fréquence)",
  className = "",
}: SpectrogramProps) {
  const gradientId = useId();

  const numRows = matrix && matrix.length > 0 ? matrix.length : 0;
  const numCols = numRows > 0 && matrix![0] ? matrix![0].length : 0;

  // Flatten to find min/max
  let minVal = 0;
  let maxVal = 1;
  if (numRows > 0 && numCols > 0) {
    let min = Infinity;
    let max = -Infinity;
    for (let r = 0; r < numRows; r++) {
      const row = matrix![r];
      if (!row) continue;
      for (let c = 0; c < row.length; c++) {
        const v = row[c] ?? 0;
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
      minVal = min;
      maxVal = max;
    }
  }

  // Frequency ticks (0, 100, 200, 300, 400 Hz)
  const freqTicks = [0, 100, 200, 300, 400].filter((f) => f <= maxFreqHz);
  // Time ticks (0, 5, 10, 15, 20, 25 s)
  const timeTicks = [0, 5, 10, 15, 20, 25].filter((t) => t <= durationSec);

  const plotMargin = {
    top: 14,
    right: 20,
    bottom: 28,
    left: compact ? 36 : 48,
  };
  const svgWidth = 500;
  const plotWidth = svgWidth - plotMargin.left - plotMargin.right;
  const plotHeight = height - plotMargin.top - plotMargin.bottom;

  // Map frequency to Y coordinate (0 Hz is at bottom, maxFreqHz is at top)
  const freqToY = (f: number) => {
    const ratio = Math.max(0, Math.min(1, f / maxFreqHz));
    return plotMargin.top + plotHeight * (1 - ratio);
  };

  // Map time to X coordinate
  const timeToX = (t: number) => {
    const ratio = Math.max(0, Math.min(1, t / durationSec));
    return plotMargin.left + plotWidth * ratio;
  };

  const dominantY =
    dominantFreqHz !== null && dominantFreqHz !== undefined
      ? freqToY(dominantFreqHz)
      : null;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-text-label">{title}</span>
        {dominantFreqHz !== null && dominantFreqHz !== undefined ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            Pic {Math.round(dominantFreqHz)} Hz
          </span>
        ) : null}
      </div>

      <div className="relative overflow-hidden rounded-[20px] bg-[#F5F6FA] p-2">
        <svg
          viewBox={`0 0 ${svgWidth} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`${title} : durée ${durationSec} s, fréquence maximale ${maxFreqHz} Hz`}
        >
          <defs>
            <linearGradient id={`energy-grad-${gradientId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#141B34" />
              <stop offset="30%" stopColor="#2B7A6F" />
              <stop offset="60%" stopColor="#3CC4E4" />
              <stop offset="85%" stopColor="#F4C752" />
              <stop offset="100%" stopColor="#E5484D" />
            </linearGradient>
          </defs>

          {/* Background */}
          <rect
            x={plotMargin.left}
            y={plotMargin.top}
            width={plotWidth}
            height={plotHeight}
            fill="#141B34"
            rx="4"
          />

          {/* Grid lines */}
          {freqTicks.map((freq) => {
            const y = freqToY(freq);
            return (
              <line
                key={`fline-${freq}`}
                x1={plotMargin.left}
                y1={y}
                x2={plotMargin.left + plotWidth}
                y2={y}
                stroke="#2B3352"
                strokeWidth="0.8"
                strokeDasharray="3 3"
              />
            );
          })}
          {timeTicks.map((time) => {
            const x = timeToX(time);
            return (
              <line
                key={`tline-${time}`}
                x1={x}
                y1={plotMargin.top}
                x2={x}
                y2={plotMargin.top + plotHeight}
                stroke="#2B3352"
                strokeWidth="0.8"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Cells */}
          {numRows > 0 && numCols > 0
            ? matrix!.map((row, rIdx) => {
                // row 0 is lowest frequency bin (or highest). In STFT row 0 is 0 Hz, row numRows-1 is maxFreq.
                // In SVG Y=0 is top, so row 0 should be at bottom: rFrac = (numRows - 1 - rIdx) / numRows
                const cellHeight = plotHeight / numRows;
                const cellWidth = plotWidth / numCols;
                const y = plotMargin.top + (numRows - 1 - rIdx) * cellHeight;

                return row.map((val, cIdx) => {
                  const x = plotMargin.left + cIdx * cellWidth;
                  const norm = (val - minVal) / (maxVal - minVal || 1);
                  const color = energyToColor(norm);

                  return (
                    <rect
                      key={`c-${rIdx}-${cIdx}`}
                      data-testid="spectrogram-cell"
                      x={x}
                      y={y}
                      width={cellWidth + 0.3}
                      height={cellHeight + 0.3}
                      fill={color}
                    />
                  );
                });
              })
            : null}

          {/* Dominant frequency indicator line */}
          {dominantY !== null ? (
            <g>
              <line
                x1={plotMargin.left}
                y1={dominantY}
                x2={plotMargin.left + plotWidth}
                y2={dominantY}
                stroke="#F4C752"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />
              <circle
                cx={plotMargin.left + plotWidth - 6}
                cy={dominantY}
                r="3"
                fill="#F4C752"
              />
            </g>
          ) : null}

          {/* Y Axis (Frequency in Hz) */}
          {freqTicks.map((freq) => {
            const y = freqToY(freq);
            return (
              <text
                key={`ftext-${freq}`}
                x={plotMargin.left - 6}
                y={y + 3.5}
                textAnchor="end"
                fontSize={compact ? "9" : "10"}
                fill="#8A8FA3"
                fontWeight="500"
              >
                {freq} Hz
              </text>
            );
          })}

          {/* X Axis (Time in s) */}
          {timeTicks.map((time) => {
            const x = timeToX(time);
            return (
              <text
                key={`ttext-${time}`}
                x={x}
                y={plotMargin.top + plotHeight + 16}
                textAnchor="middle"
                fontSize={compact ? "9" : "10"}
                fill="#8A8FA3"
                fontWeight="500"
              >
                {time} s
              </text>
            );
          })}
        </svg>

        {/* Legend bar */}
        <div className="mt-2 flex items-center justify-between text-[11px] text-text-secondary px-2">
          <span className="flex items-center gap-1.5">
            <span className="font-medium text-text-label">Énergie :</span>
            <span>Faible</span>
          </span>
          <div className="mx-2 h-2 flex-1 max-w-[120px] rounded-full overflow-hidden bg-hairline">
            <div
              className="h-full w-full"
              style={{
                background: "linear-gradient(to right, #141B34, #2B7A6F, #3CC4E4, #F4C752, #E5484D)",
              }}
            />
          </div>
          <span>Élevée</span>
        </div>
      </div>
    </div>
  );
}
