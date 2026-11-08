import { PageTitle } from "@/components/shell/page-title";
import { CaptureClient } from "@/features/capture/ui/capture-client";
import { CANONICAL_PRESSURE_THRESHOLDS } from "@/components/ui/pressure-gauge";

export default function CapturePage() {
  return (
    <div className="space-y-6">
      <header>
        <PageTitle
          first="Acquisition"
          rest="du thrill"
          subtitle="Mesure de 25 s, sans comprimer la FAV"
        />
      </header>

      <CaptureClient pressureThresholds={CANONICAL_PRESSURE_THRESHOLDS} />
    </div>
  );
}
