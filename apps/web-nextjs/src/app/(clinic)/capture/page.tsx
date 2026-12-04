import { Suspense } from "react";
import { connection } from "next/server";
import { PageTitle } from "@/components/shell/page-title";
import { PageSkeleton } from "@/components/shell/page-skeleton";
import { CaptureClient } from "@/features/capture/ui/capture-client";
import { toDeviceInfo, toPatientSummary } from "@/features/capture/data/capture-sources";
import { getDevices } from "@/features/devices/data/devices-api";
import { getPatients } from "@/features/patients/data/patients-api";
import { CANONICAL_PRESSURE_THRESHOLDS } from "@/components/ui/pressure-gauge";
import {
  createPatientAction,
  importExternalFavRecordingAction,
  importTxtMeasurementAction,
  listExternalFavRecordingsAction,
} from "./actions";
import { DISCLAIMER } from "@/libs/clinical/disclaimer";

export default function CapturePage() {
  return (
    <div className="space-y-6">
      <header>
        <PageTitle
          first="Acquisition"
          rest="du thrill"
          subtitle="Acquisition vibratoire 15 s · capteur FAV-ESP32-01 ou fichier .txt"
        />
      </header>

      <Suspense fallback={<PageSkeleton />}>
        <CaptureData />
      </Suspense>
    </div>
  );
}

/** Real patients and the registered device come from the API; if it is down the screen still opens, with empty lists. */
async function CaptureData() {
  await connection();
  const [patients, devices, externalRecordings] = await Promise.all([
    getPatients().catch(() => []),
    getDevices().catch(() => []),
    listExternalFavRecordingsAction("FAV-ESP32-01", 20).catch(() => ({
      connected: false,
      endpointHost: null,
      errorMessage: "Serveur FAV externe indisponible",
      recordings: [],
      disclaimer: DISCLAIMER,
    })),
  ]);
  const device = devices[0] ? toDeviceInfo(devices[0]) : null;
  return (
    <CaptureClient
      pressureThresholds={CANONICAL_PRESSURE_THRESHOLDS}
      initialPatients={patients.map(toPatientSummary)}
      initialDevice={device}
      initialExternalRecordings={externalRecordings}
      onRefreshExternal={listExternalFavRecordingsAction}
      onImportExternal={importExternalFavRecordingAction}
      onImportTxt={importTxtMeasurementAction}
      onCreatePatient={createPatientAction}
    />
  );
}
