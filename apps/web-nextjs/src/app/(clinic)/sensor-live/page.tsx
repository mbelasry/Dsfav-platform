import { PageTitle } from "@/components/shell/page-title";
import { SensorLiveDashboard } from "@/features/sensor-live/ui/sensor-live-dashboard";

export default function SensorLivePage() {
  return (
    <div className="space-y-6">
      <PageTitle
        first="Capteur"
        rest="en direct"
        subtitle="Connexion USB et visualisation des mesures reçues en temps réel"
      />
      <SensorLiveDashboard />
    </div>
  );
}
