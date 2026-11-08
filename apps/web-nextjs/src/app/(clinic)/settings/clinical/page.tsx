import { connection } from "next/server";
import {
  getActiveClinicalSettings,
  getClinicalSettingsIdentity,
  getClinicalThresholds,
} from "@/features/settings/data/clinical-settings-api";
import { ClinicalSettings } from "@/features/settings/ui/clinical-settings";
import {
  approveClinicalThresholdAction,
  proposeClinicalThresholdAction,
} from "./actions";

export default async function Page() {
  await connection();
  const identity = await getClinicalSettingsIdentity();
  const canAccess = identity.role === "NEPHROLOGIST" || identity.role === "ADMIN";
  const active = canAccess ? await getActiveClinicalSettings() : null;

  return (
    <main className="p-6 space-y-4">
      <ClinicalSettings
        role={identity.role}
        userId={identity.userId}
        activeVersion={active?.version ?? null}
        activeDate={active?.publishedAt ?? null}
        thresholds={getClinicalThresholds(active)}
        onPropose={proposeClinicalThresholdAction}
        onApprove={approveClinicalThresholdAction}
      />
    </main>
  );
}
