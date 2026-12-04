import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { DISCLAIMER } from "@/libs/clinical/disclaimer";
import { DEMO_THRILL_ANALYSIS } from "../data/demo-capture";
import { ExternalFavSyncCard } from "./external-fav-sync-card";

describe("ExternalFavSyncCard [UC1] [NO-LOSS]", () => {
  afterEach(cleanup);

  it("[UC1] [NO-LOSS] displays FAV-ESP32-01 recordings with French formatting and triggers external import", async () => {
    const onRefresh = vi.fn(async () => ({
      connected: true,
      endpointHost: "fav.example.supabase.co",
      errorMessage: null,
      recordings: [
        {
          id: 7,
          device_id: "FAV-ESP32-01",
          session_id: 338677,
          fs_hz: 1000,
          bandpass_low_hz: 50,
          bandpass_high_hz: 400,
          sample_count: 15000,
          rms_g: 0.003039,
          peak_g: 0.05901,
          recorded_at: "2026-12-03T20:54:21.436579+00:00",
          imported: false,
        },
      ],
      disclaimer: DISCLAIMER,
    }));

    const onImportExternal = vi.fn(async () => ({
      measurementId: "m-ext-7",
      status: "NORMAL" as const,
      rejectReason: "NONE" as const,
      quality_gate: {
        passed: true,
        clean_duration_sec: 15,
        artifact_ratio_pct: 0,
        avg_pressure_kpa: 5.0,
        reject_reason: "NONE" as const,
        message: "Qualité conforme",
      },
      features: {
        rms: 0.003039,
        peak_to_peak: 0.05901,
        dominant_freq_hz: 124.5,
        stenosis_ratio: 0.42,
      },
      thrill_analysis: DEMO_THRILL_ANALYSIS,
      baseline_comparison: {
        deviation_score: 0.3,
        is_unusual_evolution: false,
        status: "NORMAL" as const,
        alert_label: "Mesure correcte",
        clinical_explanation: "Mesure correcte",
        disclaimer: DISCLAIMER,
      },
      disclaimer: DISCLAIMER,
    }));

    const onImportTxt = vi.fn();
    const onImportedResult = vi.fn();

    render(
      <ExternalFavSyncCard
        idPseudo="PT-CAS-8841"
        initialData={{
          connected: true,
          endpointHost: "fav.example.supabase.co",
          errorMessage: null,
          recordings: [
            {
              id: 7,
              device_id: "FAV-ESP32-01",
              session_id: 338677,
              fs_hz: 1000,
              bandpass_low_hz: 50,
              bandpass_high_hz: 400,
              sample_count: 15000,
              rms_g: 0.003039,
              peak_g: 0.05901,
              recorded_at: "2026-12-03T20:54:21.436579+00:00",
              imported: false,
            },
          ],
          disclaimer: DISCLAIMER,
        }}
        onRefresh={onRefresh}
        onImportExternal={onImportExternal}
        onImportTxt={onImportTxt}
        onImportedResult={onImportedResult}
      />,
    );

    expect(screen.getByText("Connecté · FAV-ESP32-01")).toBeInTheDocument();
    expect(screen.getAllByText("#7").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Dernier").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Non assigné").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("0,0030 g").length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/2026-12-03T/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /importer le dernier/i }));

    await waitFor(() => {
      expect(onImportExternal).toHaveBeenCalledWith({
        idPseudo: "PT-CAS-8841",
        recordingId: undefined,
        deviceCode: "FAV-ESP32-01",
      });
      expect(onImportedResult).toHaveBeenCalledWith(
        expect.objectContaining({
          idPseudo: "PT-CAS-8841",
          thrillAnalysis: DEMO_THRILL_ANALYSIS,
        }),
      );
    });
  });
});
