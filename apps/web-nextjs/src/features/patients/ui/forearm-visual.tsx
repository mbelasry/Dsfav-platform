import { Card } from "@/components/ui/card";
import { armSideLabel, fistulaLabel } from "../model/format";

export interface ForearmCallout {
  label: string;
  tone: "amber" | "coral" | "green";
}

export interface ForearmVisualProps {
  fistulaType: string;
  armSide: string;
  callouts?: ForearmCallout[];
  className?: string;
}

const TONE_CLASSES: Record<ForearmCallout["tone"], string> = {
  amber: "bg-accent-tint text-warning-text",
  coral: "bg-critical-tint text-critical-text",
  green: "bg-primary-tint text-primary",
};

export function ForearmVisual({
  fistulaType,
  armSide,
  callouts = [],
  className = "",
}: ForearmVisualProps) {
  const mirrored = armSide === "RIGHT";

  return (
    <Card className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[13px] font-medium tracking-wide text-text-label">Carte de la fistule</h2>
        <span className="text-xs text-text-secondary">
          {fistulaLabel(fistulaType)} · {armSideLabel(armSide)}
        </span>
      </div>

      <svg
        viewBox="0 0 420 180"
        className={`h-auto w-full ${mirrored ? "-scale-x-100" : ""}`}
        role="img"
        aria-label={`Schéma de la fistule ${fistulaLabel(fistulaType)}, bras ${armSideLabel(armSide)}`}
      >
        <path
          d="M18 90 Q 62 44 140 56 L 336 50 Q 398 58 398 90 Q 398 122 336 130 L 140 124 Q 62 136 18 90 Z"
          fill="#F5F6FA"
          stroke="#ECEEF3"
          strokeWidth="2"
        />
        <path
          d="M42 102 C 118 88, 176 98, 238 92 S 336 82, 386 88"
          fill="none"
          stroke="#E5484D"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M42 70 C 118 56, 176 66, 238 60 S 336 50, 386 56"
          fill="none"
          stroke="#3CC4E4"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="250" cy="89" r="9" fill="#F4C752" opacity="0.65" />
        <circle cx="250" cy="89" r="3.5" fill="#B27A00" />
      </svg>

      {callouts.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {callouts.map((callout) => (
            <li
              key={callout.label}
              className={`rounded-full px-3 py-1 text-xs font-medium ${TONE_CLASSES[callout.tone]}`}
            >
              {callout.label}
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
