import { connection } from "next/server";
import { PageTitle } from "@/components/shell/page-title";
import {
  getActiveClinicalConfig,
  getDevices,
  getSessionRole,
} from "@/features/devices/data/devices-api";
import { resolveDeviceThresholds } from "@/features/devices/model/constants";
import type { ApiDeviceSummary } from "@/features/devices/model/types";
import { DevicesView } from "@/features/devices/ui/devices-view";
import { calibrateDeviceAction } from "./actions";

export default async function DevicesPage() {
  await connection();

  const rolePromise = getSessionRole();
  const configPromise = getActiveClinicalConfig();

  let devices: ApiDeviceSummary[] = [];
  let unavailable = false;

  try {
    devices = await getDevices();
  } catch {
    unavailable = true;
  }

  const [role, config] = await Promise.all([rolePromise, configPromise]);

  return (
    <div className="space-y-6">
      <PageTitle
        first="Flotte DSFAV"
        rest="et synchronisation"
        subtitle="Appareils, batterie et écart de gain de la flotte"
      />
      <DevicesView
        devices={devices}
        role={role}
        thresholds={resolveDeviceThresholds(config)}
        unavailable={unavailable}
        onCalibrate={calibrateDeviceAction}
      />
    </div>
  );
}
