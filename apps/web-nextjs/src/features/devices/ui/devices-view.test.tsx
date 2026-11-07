import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DISCLAIMER } from "@/libs/clinical/disclaimer";
import { DevicesView } from "./devices-view";
import type { ApiDeviceSummary, DeviceThresholds } from "../model/types";

afterEach(cleanup);

const THRESHOLDS: DeviceThresholds = {
  batteryWarnPct: 20,
  batteryBlockPct: 15,
  gainTolerancePct: 3,
};

function device(overrides: Partial<ApiDeviceSummary> = {}): ApiDeviceSummary {
  return {
    id: "9f2a0d7e-16f4-4a4a-9a1b-1a0f2c3d4e5f",
    serialNumber: "DSFAV-UNIT-04",
    macAddress: "AA:BB:CC:DD:EE:04",
    calibrationGain: 1.039,
    lastBatteryPct: 12,
    lastSeenAt: "2026-11-03T07:52:00",
    ...overrides,
  };
}

describe("DevicesView", () => {
  it("[UC13] shows the blocked battery and out-of-tolerance gain against the configured thresholds", () => {
    render(<DevicesView devices={[device()]} role="ADMIN" thresholds={THRESHOLDS} />);

    expect(screen.getByText("12 % · bloquée sous 15 %")).toBeInTheDocument();
    expect(screen.getByText("+3,9 % hors tolérance 3 %")).toBeInTheDocument();
  });

  it("[UC13] renders battery and gain statuses from the threshold props, not literals", () => {
    render(
      <DevicesView
        devices={[device()]}
        role="ADMIN"
        thresholds={{ batteryWarnPct: 25, batteryBlockPct: 10, gainTolerancePct: 8 }}
      />,
    );

    expect(screen.getByText("12 % · faible sous 25 %")).toBeInTheDocument();
    expect(screen.getByText("+3,9 % dans la tolérance 8 %")).toBeInTheDocument();
  });

  it("[AUTHZ-MATRIX] nurse sees no admin actions and « Réservé à l’administration »", () => {
    render(<DevicesView devices={[device()]} role="NURSE" thresholds={THRESHOLDS} />);

    expect(screen.queryByRole("button", { name: "Lancer la calibration" })).not.toBeInTheDocument();
    expect(screen.getByText("Réservé à l’administration")).toBeInTheDocument();
  });

  it("[AUTHZ-MATRIX] admin sees the calibration action on the flagged device", () => {
    render(
      <DevicesView
        devices={[device()]}
        role="ADMIN"
        thresholds={THRESHOLDS}
        onCalibrate={async () => ({ error: null, ok: false })}
      />,
    );

    expect(screen.getByRole("button", { name: "Lancer la calibration" })).toBeInTheDocument();
    expect(screen.queryByText("Réservé à l’administration")).not.toBeInTheDocument();
  });

  it("[UC12] a failed sync says the sessions stay on the device and offers no fake retry", () => {
    render(
      <DevicesView
        devices={[device({ serialNumber: "DSFAV-UNIT-03" })]}
        role="NURSE"
        thresholds={THRESHOLDS}
        syncFailures={[{ deviceSerial: "DSFAV-UNIT-03", sessionsCount: 3 }]}
      />,
    );

    expect(screen.getByText(/Échec de l’envoi de 3 sessions/)).toBeInTheDocument();
    expect(screen.getByText(/ne sont pas perdues/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Réessayer" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Réessayer" })).toBeDisabled();
    expect(
      screen.getByText("Disponible quand la synchronisation sera connectée"),
    ).toBeInTheDocument();
  });

  it("[UC13] shows configuration unavailable and applies no thresholds without an active config", () => {
    render(<DevicesView devices={[device()]} role="NURSE" thresholds={null} />);

    expect(screen.getByText("Configuration indisponible")).toBeInTheDocument();
    expect(screen.queryByText(/· bloquée sous/)).not.toBeInTheDocument();
    expect(screen.queryByText(/· faible sous/)).not.toBeInTheDocument();
    expect(screen.queryByText(/hors tolérance \d/)).not.toBeInTheDocument();
    expect(screen.queryByText(/dans la tolérance/)).not.toBeInTheDocument();
    expect(screen.getByText("12 %")).toBeInTheDocument();
    expect(screen.getByText("+3,9 %")).toBeInTheDocument();
  });

  it("[UC12] shows how the patient baseline continues across devices", () => {
    render(
      <DevicesView
        devices={[device()]}
        role="NEPHROLOGIST"
        thresholds={THRESHOLDS}
        continuity={[
          {
            idPseudo: "PT-CAS-8841",
            deviceSerial: "DSFAV-UNIT-01",
            recordedAt: "2026-11-02T07:52:00",
          },
          {
            idPseudo: "PT-CAS-8841",
            deviceSerial: "DSFAV-UNIT-03",
            recordedAt: "2026-10-28T07:52:00",
          },
        ]}
      />,
    );

    expect(screen.getByText("PT-CAS-8841 · DSFAV-UNIT-01")).toBeInTheDocument();
    expect(screen.getByText("PT-CAS-8841 · DSFAV-UNIT-03")).toBeInTheDocument();
  });

  it("shows an explicit empty state when the fleet is empty", () => {
    render(<DevicesView devices={[]} role="ADMIN" thresholds={THRESHOLDS} />);

    expect(screen.getByText("Aucun appareil enregistré.")).toBeInTheDocument();
  });

  it("[DISCLAIMER] devices screen shows the verbatim clinical disclaimer", () => {
    render(<DevicesView devices={[]} role="NURSE" thresholds={THRESHOLDS} />);

    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
  });
});
