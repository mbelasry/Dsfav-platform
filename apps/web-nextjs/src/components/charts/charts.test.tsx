import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SessionTrendChart } from "./session-trend-chart";
import { Sparkline } from "./sparkline";
import { ReferenceBarChart } from "./reference-bar-chart";
import { SpectrogramChart } from "./spectrogram-chart";
import { PressureStrip } from "./pressure-strip";

describe("Medical Chart Components [UC8] [UC2]", () => {
  afterEach(() => {
    cleanup();
  });

  describe("SessionTrendChart [UC8]", () => {
    const mockSessions = [
      {
        measurementId: "m-01",
        recordedAt: "2026-11-01T10:00:00Z",
        rmsG: 0.125,
        status: "NORMAL" as const,
      },
      {
        measurementId: "m-02",
        recordedAt: "2026-11-03T10:00:00Z",
        rmsG: 0.138,
        status: "NORMAL" as const,
      },
      {
        measurementId: "m-03",
        recordedAt: "2026-11-05T10:00:00Z",
        rmsG: 0.192,
        status: "UNUSUAL_EVOLUTION" as const,
      },
    ];

    it("[UC8] renders trend chart with French title, baseline line, and points count", () => {
      render(
        <SessionTrendChart
          sessions={mockSessions}
          baseline={{ rmsG: 0.130, peakFreqHz: 75, stenosisRatio: 0.35 }}
          thresholdRms={0.180}
        />,
      );

      expect(screen.getByText("RMS par séance")).toBeInTheDocument();
      expect(screen.getAllByText("Baseline").length).toBeGreaterThan(0);
      expect(screen.getByText("Seuil d'alerte")).toBeInTheDocument();
      // Accessible data table should contain the values
      const table = screen.getByRole("table", { name: /valeurs rms par séance/i });
      expect(table).toBeInTheDocument();
      expect(screen.getByText("0,125 g")).toBeInTheDocument();
      expect(screen.getByText("0,192 g")).toBeInTheDocument();
    });
  });

  describe("Sparkline [UC8]", () => {
    it("[UC8] renders accessible sparkline with formatted values", () => {
      render(<Sparkline values={[0.12, 0.14, 0.18]} label="Évolution RMS" unit="g" />);
      const el = screen.getByRole("img", { name: /Évolution RMS/i });
      expect(el).toBeInTheDocument();
      expect(el.getAttribute("aria-label")).toContain("0,12");
      expect(el.getAttribute("aria-label")).toContain("0,18");
    });
  });

  describe("ReferenceBarChart [UC8]", () => {
    it("[UC8] renders value vs baseline comparison with units and French format", () => {
      render(
        <ReferenceBarChart
          label="Énergie RMS"
          currentValue={0.165}
          baselineValue={0.130}
          unit="g"
        />,
      );
      expect(screen.getByText("Énergie RMS")).toBeInTheDocument();
      expect(screen.getByText(/0,165 g \/ 0,130 g/)).toBeInTheDocument();
    });
  });

  describe("SpectrogramChart [UC8]", () => {
    it("[UC8] renders spectrogram with energy legend and frequency axis", () => {
      const fixtureMatrix = [
        [0.1, 0.2, 0.5],
        [0.3, 0.8, 0.4],
      ];
      render(
        <SpectrogramChart
          matrix={fixtureMatrix}
          durationSec={25}
          maxFreqHz={400}
          dominantFreqHz={120}
        />,
      );
      expect(screen.getByText("Spectrogramme (temps / fréquence)")).toBeInTheDocument();
      expect(screen.getByText("Énergie :")).toBeInTheDocument();
      expect(screen.getByText("Faible")).toBeInTheDocument();
      expect(screen.getByText("Élevée")).toBeInTheDocument();
      expect(screen.getByText("Pic 120 Hz")).toBeInTheDocument();
    });
  });

  describe("PressureStrip [UC2]", () => {
    it("[UC2] renders optimal zone status in French", () => {
      render(<PressureStrip pressureKpa={5.2} status="capturing" />);
      expect(screen.getByText(/Plage cible : 3,0 à 8,5 kPa/i)).toBeInTheDocument();
      expect(screen.getByText("Actif")).toBeInTheDocument();
    });

    it("[UC2] displays blocked message below 2.5 kPa", () => {
      render(<PressureStrip pressureKpa={1.8} status="idle" />);
      const blocked = screen.getByTestId("pressure-strip-blocked");
      expect(blocked).toHaveTextContent(/Appui insuffisant \(< 2,5 kPa\) · acquisition bloquée/i);
    });

    it("[UC2] displays compression risk message above 9.0 kPa", () => {
      render(<PressureStrip pressureKpa={10.4} status="idle" />);
      const blocked = screen.getByTestId("pressure-strip-blocked");
      expect(blocked).toHaveTextContent(/Risque de compression \(> 9,0 kPa\) · acquisition bloquée/i);
    });
  });
});
