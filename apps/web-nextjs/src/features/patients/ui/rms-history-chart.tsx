"use client";

import { useId, useState } from "react";
import { Card } from "@/components/ui/card";
import { formatDecimal, formatGrams, formatSessionDate } from "../model/format";
import type { BaselineFeatures, ClinicalStatus, SessionView } from "../model/types";
import { ReviewStatusPill } from "./review-status-pill";

export interface RmsHistoryChartProps {
  sessions: SessionView[];
  baseline: BaselineFeatures | null;
  className?: string;
}

const STATUS_COLORS: Record<ClinicalStatus, string> = {
  NORMAL: "#23A26D",
  TO_CONFIRM: "#5B6075",
  UNUSUAL_EVOLUTION: "#E9A621",
  REJECTED_QUALITY: "#6F6CF2",
  BASELINE_BUILDING: "#2B7A6F",
};

const STATUS_LABELS: Record<ClinicalStatus, string> = {
  NORMAL: "Mesure stable",
  TO_CONFIRM: "À confirmer",
  UNUSUAL_EVOLUTION: "Évolution inhabituelle",
  REJECTED_QUALITY: "Qualité rejetée",
  BASELINE_BUILDING: "Construction référence",
};

export function RmsHistoryChart({ sessions, baseline, className = "" }: RmsHistoryChartProps) {
  const [activePoint, setActivePoint] = useState<number | null>(null);
  const patternId = useId();

  // Show up to the last 12 sessions with valid RMS
  const rows = sessions.filter((session) => session.rmsG !== null).slice(-12);

  if (rows.length === 0) return null;

  // Chart layout
  const width = 520;
  const height = 220;
  const margin = { top: 28, right: 30, bottom: 40, left: 60 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;

  // Find max RMS for scale
  const values = rows.map((r) => r.rmsG as number);
  if (baseline) values.push(baseline.rmsG);
  const rawMax = Math.max(...values, 0.2);
  // Round up to nearest 0.05
  const maxRms = Math.ceil(rawMax * 20) / 20;

  const yTicks = [0, maxRms * 0.25, maxRms * 0.5, maxRms * 0.75, maxRms];

  const getY = (val: number) => {
    const ratio = Math.max(0, Math.min(1, val / maxRms));
    return margin.top + plotHeight * (1 - ratio);
  };

  const getX = (idx: number) => {
    if (rows.length === 1) return margin.left + plotWidth / 2;
    return margin.left + (idx / (rows.length - 1)) * plotWidth;
  };

  // Generate path data for connecting line
  const linePoints = rows.map((r, i) => `${getX(i)},${getY(r.rmsG as number)}`).join(" ");

  const baselineY = baseline ? getY(baseline.rmsG) : null;

  return (
    <Card className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[13px] font-medium tracking-wide text-text-label">RMS par séance</h2>
        <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-text-muted" />
            Baseline
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-normal" />
            Stable
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-warning" />
            Évolution
          </span>
        </div>
      </div>

      {/* SVG Line Chart with full axes, scales and ticks */}
      <div className="relative overflow-hidden rounded-[20px] bg-[#F5F6FA] p-2" role="img" aria-label="Graphique d'évolution du RMS">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block select-none">
          <defs>
            <pattern id={patternId} width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill="#F5F6FA" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#ECEEF3" strokeWidth="1" />
            </pattern>
          </defs>

          {/* Background rect */}
          <rect x={margin.left} y={margin.top} width={plotWidth} height={plotHeight} fill="#FFFFFF" rx="8" />

          {/* Y Axis Grid & Ticks */}
          {yTicks.map((val) => {
            const y = getY(val);
            return (
              <g key={`y-${val}`}>
                <line
                  x1={margin.left}
                  y1={y}
                  x2={margin.left + plotWidth}
                  y2={y}
                  stroke="#ECEEF3"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <text
                  x={margin.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#8A8FA3"
                  fontWeight="500"
                >
                  {formatDecimal(val, 3)} g
                </text>
              </g>
            );
          })}

          {/* Baseline reference line */}
          {baseline && baselineY !== null ? (
            <g>
              <line
                x1={margin.left}
                y1={baselineY}
                x2={margin.left + plotWidth}
                y2={baselineY}
                stroke="#6B7085"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <rect
                x={margin.left + plotWidth - 110}
                y={baselineY - 18}
                width="106"
                height="16"
                rx="8"
                fill="#141B34"
              />
              <text
                x={margin.left + plotWidth - 57}
                y={baselineY - 6}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="9"
                fontWeight="600"
              >
                {`Baseline ${formatGrams(baseline.rmsG)}`}
              </text>
            </g>
          ) : null}

          {/* X Axis Grid & Dates (French dd/MM) */}
          {rows.map((session, idx) => {
            const x = getX(idx);
            const dateStr = session.recordedAt
              ? (() => {
                  const d = new Date(session.recordedAt);
                  if (isNaN(d.getTime())) return `S${idx + 1}`;
                  const day = String(d.getDate()).padStart(2, "0");
                  const mo = String(d.getMonth() + 1).padStart(2, "0");
                  return `${day}/${mo}`;
                })()
              : `S${idx + 1}`;

            return (
              <g key={`x-${session.measurementId}-${idx}`}>
                <line
                  x1={x}
                  y1={margin.top}
                  x2={x}
                  y2={margin.top + plotHeight}
                  stroke="#F2F3F7"
                  strokeWidth="0.8"
                />
                <text
                  x={x}
                  y={margin.top + plotHeight + 16}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#5B6075"
                  fontWeight="500"
                >
                  {dateStr}
                </text>
              </g>
            );
          })}

          {/* Connecting line */}
          {rows.length > 1 ? (
            <polyline
              fill="none"
              stroke="#2B7A6F"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={linePoints}
            />
          ) : null}

          {/* Points */}
          {rows.map((session, idx) => {
            const x = getX(idx);
            const y = getY(session.rmsG as number);
            const color = STATUS_COLORS[session.status] ?? "#2B7A6F";
            const label = STATUS_LABELS[session.status] ?? "Mesure";
            const isActive = activePoint === idx;

            return (
              <g
                key={`p-${session.measurementId}`}
                className="cursor-pointer"
                onMouseEnter={() => setActivePoint(idx)}
                onMouseLeave={() => setActivePoint(null)}
              >
                <circle
                  data-testid="rms-chart-point"
                  cx={x}
                  cy={y}
                  r={isActive ? "7" : "5"}
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  className="transition-all duration-150"
                />
                <title>{`${label} · ${formatGrams(session.rmsG as number)}`}</title>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Accessible data table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-text-secondary" aria-label="Valeurs RMS par séance">
          <caption className="sr-only">Valeurs représentées dans le graphique RMS</caption>
          <thead>
            <tr>
              <th scope="col" className="py-1 pr-3 font-medium">Séance</th>
              <th scope="col" className="py-1 pr-3 font-medium">Date</th>
              <th scope="col" className="py-1 pr-3 font-medium">Statut</th>
              <th scope="col" className="py-1 text-right font-medium">RMS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((session, index) => (
              <tr key={session.measurementId} className="border-t border-hairline">
                <th scope="row" className="py-1 pr-3 font-normal">{`S${index + 1}`}</th>
                <td className="py-1 pr-3">{formatSessionDate(session.recordedAt) ?? "Date inconnue"}</td>
                <td className="py-1 pr-3">
                  <ReviewStatusPill status={session.status} className="scale-90 origin-left" />
                </td>
                <td className="py-1 text-right font-tabular">{formatGrams(session.rmsG as number)}</td>
              </tr>
            ))}
          </tbody>
          {baseline ? (
            <tfoot>
              <tr className="border-t-2 border-hairline font-medium text-text-primary">
                <th scope="row" className="py-1.5 pr-3">Baseline</th>
                <td className="py-1.5 pr-3" colSpan={2}>Valeur de référence</td>
                <td className="py-1.5 text-right font-tabular">{formatGrams(baseline.rmsG)}</td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </Card>
  );
}
