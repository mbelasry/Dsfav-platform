"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export interface ProtocolCardProps {
  className?: string;
}

const STEPS = [
  "Boîtier désinfecté",
  "Contact cutané seul, sans comprimer la FAV",
  "Capteur posé sur le thrill, bras immobile",
] as const;

/** Pre-measurement checklist for the nurse. Reminders only: ticking changes nothing in the measurement gates. */
export function ProtocolCard({ className = "" }: ProtocolCardProps) {
  const [done, setDone] = useState<boolean[]>(() => STEPS.map(() => false));
  const remaining = done.filter((value) => !value).length;

  return (
    <div
      className={`bg-accent-tint text-text-primary rounded-[28px] p-6 flex flex-col justify-between gap-4 shadow-[var(--shadow-card)] min-h-[220px] ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-warning-text uppercase tracking-wider">Avant la mesure</span>
        <span className="text-xs text-text-secondary" aria-live="polite">
          {remaining === 0 ? "Tout est prêt" : `${remaining} à vérifier`}
        </span>
      </div>

      <ul className="space-y-2.5">
        {STEPS.map((label, index) => (
          <li key={label}>
            <button
              type="button"
              role="checkbox"
              aria-checked={done[index]}
              onClick={() => setDone((prev) => prev.map((value, i) => (i === index ? !value : value)))}
              className="flex w-full items-center gap-2.5 text-left text-xs font-medium text-text-primary focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition ${
                  done[index] ? "bg-normal-tint text-normal-text border-normal-text/30" : "bg-surface border-hairline text-transparent"
                }`}
              >
                <Check className="w-3 h-3" aria-hidden="true" />
              </span>
              <span className={done[index] ? "text-text-secondary" : undefined}>{label}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="pt-2 text-[11px] text-text-secondary border-t border-warning-text/15">
        Durée 25 s. Appui stable 1,0 s requis avant le top départ.
      </div>
    </div>
  );
}
