import Image from "next/image";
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
    <Card className={`flex flex-col justify-between h-full min-h-[220px] p-5 space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[13px] font-medium tracking-wide text-text-label">Carte de la fistule</h2>
        <span className="text-xs text-text-secondary">
          {fistulaLabel(fistulaType)} · {armSideLabel(armSide)}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-[16px] bg-well px-4 py-4 flex-1 flex items-center justify-center">
        <Image
          src="/fistula-arm.svg"
          alt={`Schéma de la fistule ${fistulaLabel(fistulaType)}, bras ${armSideLabel(armSide)}`}
          width={420}
          height={110}
          unoptimized
          priority
          className={`h-[110px] w-auto max-w-full select-none object-contain ${mirrored ? "-scale-x-100" : ""}`}
        />
      </div>

      {callouts.length > 0 ? (
        <ul className="flex flex-wrap gap-2 pt-0.5">
          {callouts.map((callout, index) => (
            <li
              key={index}
              className={`rounded-full px-3 py-0.5 text-xs font-medium ${TONE_CLASSES[callout.tone]}`}
            >
              {callout.label}
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
