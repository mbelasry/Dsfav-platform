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

/** Compact fistula strip: the drawing beside the type, the side and the latest changes. No empty area. */
export function ForearmVisual({
  fistulaType,
  armSide,
  callouts = [],
  className = "",
}: ForearmVisualProps) {
  const mirrored = armSide === "RIGHT";
  const drawing = /BRACHIO|brachio/.test(fistulaType) ? "/fistula-brachio.svg" : "/fistula-radio-cephalic.svg";

  return (
    <Card className={`flex flex-col gap-4 p-5 md:flex-row md:items-center ${className}`}>
      <div className="flex shrink-0 flex-col items-center justify-center gap-2 rounded-[16px] bg-well px-4 py-3 md:w-[320px]">
        <Image
          src={drawing}
          alt={`Schéma de la fistule ${fistulaLabel(fistulaType)}, bras ${armSideLabel(armSide)}`}
          width={420}
          height={110}
          unoptimized
          priority
          className={`h-[84px] w-auto max-w-full select-none object-contain ${mirrored ? "-scale-x-100" : ""}`}
        />
        <ul aria-hidden="true" className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-text-secondary">
          <li className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-critical" />Artère</li>
          <li className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-cyan" />Veine</li>
          <li className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-primary" />Capteur</li>
          <li className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-accent" />Anastomose</li>
        </ul>
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[13px] font-medium tracking-wide text-text-label">Fistule</h2>
          <span className="text-sm font-medium text-text-primary">
            {fistulaLabel(fistulaType)} · {armSideLabel(armSide)}
          </span>
        </div>
        {callouts.length > 0 ? (
          <ul aria-label="Changements par rapport à la baseline" className="flex flex-wrap gap-2">
            {callouts.map((callout, index) => (
              <li
                key={index}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${TONE_CLASSES[callout.tone]}`}
              >
                {callout.label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-text-secondary">Aucun changement à afficher pour le moment.</p>
        )}
      </div>
    </Card>
  );
}
