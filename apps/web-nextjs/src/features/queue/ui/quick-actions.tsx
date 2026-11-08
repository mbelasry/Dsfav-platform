import Link from "next/link";
import type { ReactNode } from "react";
import { Activity, Check, RotateCcw, TriangleAlert } from "lucide-react";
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
        unusual === 0 ? <Check className="h-5 w-5" aria-hidden="true" /> : <TriangleAlert className="h-5 w-5" aria-hidden="true" />,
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
        rejected === 0 ? <Check className="h-5 w-5" aria-hidden="true" /> : <RotateCcw className="h-5 w-5" aria-hidden="true" />,
    },
    {
      href: "/capture",
      label: "Ouvrir l’acquisition",
      detail: "Mesure au fauteuil",
      iconBgClass: "bg-periwinkle-tint text-periwinkle",
      icon: <Activity className="h-5 w-5" aria-hidden="true" />,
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
