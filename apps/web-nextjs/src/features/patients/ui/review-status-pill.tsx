import type { ReactNode } from "react";
import { StatusPill } from "@/components/ui/status-pill";
import type { ClinicalStatus } from "../model/types";

export interface ReviewStatusPillProps {
  status: ClinicalStatus;
  baselineStep?: number;
  className?: string;
}

function NeutralPill({ label, icon, className = "" }: { label: string; icon: ReactNode; className?: string }) {
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2 rounded-full bg-well px-3.5 py-1.5 text-sm font-medium text-text-secondary ${className}`}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
}

export function ReviewStatusPill({ status, baselineStep, className }: ReviewStatusPillProps) {
  if (status === "TO_CONFIRM") {
    return (
      <NeutralPill
        className={className}
        label="À confirmer"
        icon={
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        }
      />
    );
  }

  if (status === "BASELINE_BUILDING") {
    return (
      <NeutralPill
        className={className}
        label={baselineStep === undefined ? "Référence en cours" : `Référence ${baselineStep}/3`}
        icon={
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" strokeDasharray="4 4" />
          </svg>
        }
      />
    );
  }

  const label =
    status === "NORMAL" ? "Mesure stable" : status === "REJECTED_QUALITY" ? "Mesure à refaire" : undefined;

  return <StatusPill status={status} label={label} className={className} />;
}
