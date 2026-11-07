import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import type { ApiQueueItem } from "../model/types";

export interface QuickActionsProps {
  queue: ApiQueueItem[];
  className?: string;
}

interface ActionCard {
  href: string;
  label: string;
  detail: string;
  iconBgClass: string;
  icon: ReactNode;
}

function countByStatus(queue: ApiQueueItem[], status: ApiQueueItem["status"]): number {
  return queue.filter((item) => item.status === status).length;
}

export function QuickActions({ queue, className = "" }: QuickActionsProps) {
  const unusual = countByStatus(queue, "UNUSUAL_EVOLUTION");
  const rejected = countByStatus(queue, "REJECTED_QUALITY");

  const actions: ActionCard[] = [
    {
      href: "/patients",
      label:
        unusual === 0
          ? "Aucune évolution à examiner"
          : unusual === 1
            ? "Voir l’évolution inhabituelle"
            : `Voir les ${unusual} évolutions inhabituelles`,
      detail: "Revue des écarts à la baseline",
      iconBgClass: unusual === 0 ? "bg-normal-tint text-normal-text" : "bg-warning-tint text-warning-text",
      icon:
        unusual === 0 ? (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        ) : (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        ),
    },
    {
      href: "/patients",
      label:
        rejected === 0
          ? "Aucune mesure à refaire"
          : rejected === 1
            ? "Voir la mesure à refaire"
            : `Voir les ${rejected} mesures à refaire`,
      detail: "Qualité du signal à corriger",
      iconBgClass: rejected === 0 ? "bg-normal-tint text-normal-text" : "bg-critical-tint text-critical-text",
      icon:
        rejected === 0 ? (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        ) : (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
            <path d="M16 21h5v-5" />
          </svg>
        ),
    },
    {
      href: "/capture",
      label: "Ouvrir l’acquisition",
      detail: "Mesure au fauteuil",
      iconBgClass: "bg-periwinkle-tint text-periwinkle",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      ),
    },
  ];

  return (
    <div className={`grid grid-cols-1 gap-3 md:grid-cols-3 ${className}`}>
      {actions.map((action) => (
        <Link
          key={action.label}
          href={action.href}
          className="block rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Card className="flex h-full items-center gap-4 transition hover:shadow-md">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${action.iconBgClass}`}>
              {action.icon}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-text-primary">{action.label}</span>
              <span className="block text-xs text-text-secondary">{action.detail}</span>
            </span>
          </Card>
        </Link>
      ))}
    </div>
  );
}
