import { Suspense } from "react";
import { connection } from "next/server";
import { PageTitle } from "@/components/shell/page-title";
import { PageSkeleton } from "@/components/shell/page-skeleton";
import { getExternalFavSummary, getQueue } from "@/features/queue/data/queue-api";
import { getSessionRole } from "@/features/patients/data/patients-api";
import type { ApiQueueItem } from "@/features/queue/model/types";
import { DashboardView } from "@/features/queue/ui/dashboard-view";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageTitle
        first="Tableau"
        rest="de bord"
        subtitle="File de triage du jour et accès rapides"
      />
      <Suspense fallback={<PageSkeleton />}>
        <DashboardData />
      </Suspense>
    </div>
  );
}

async function DashboardData() {
  await connection();

  let queue: ApiQueueItem[] = [];
  let unavailable = false;

  const [queueResult, externalSummary, role] = await Promise.all([
    getQueue().catch(() => null),
    getExternalFavSummary().catch(() => null),
    getSessionRole().catch(() => null),
  ]);

  if (queueResult === null) {
    unavailable = true;
  } else {
    queue = queueResult;
  }

  return (
    <DashboardView
      queue={queue}
      unavailable={unavailable}
      canCapture={role === "NURSE" || role === "ADMIN"}
      externalSummary={externalSummary}
    />
  );
}
