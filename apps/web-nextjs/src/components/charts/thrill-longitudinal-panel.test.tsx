import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ThrillLongitudinalPanel } from "./thrill-longitudinal-panel";
import { DEMO_THRILL_ANALYSIS } from "@/features/capture/data/demo-capture";

describe("ThrillLongitudinalPanel [UC1] [UC6] [UC8]", () => {
  afterEach(cleanup);

  it("[UC1] [UC8] renders the 5 Python summary metrics with French decimals and all 6 chart panels", () => {
    render(<ThrillLongitudinalPanel analysis={DEMO_THRILL_ANALYSIS} />);

    expect(screen.getByText("RMS (centré)")).toBeInTheDocument();
    expect(screen.getByText("0,0312")).toBeInTheDocument();
    expect(screen.getByText("Amplitude crête-à-crête")).toBeInTheDocument();
    expect(screen.getByText("Kurtosis (excès Fisher)")).toBeInTheDocument();
    expect(screen.getByText("Intensité du thrill")).toBeInTheDocument();
    expect(screen.getByText("Centroïde spectral")).toBeInTheDocument();
    expect(screen.getByText("124,5")).toBeInTheDocument();

    expect(screen.getByText("1. Signal brut (mg)")).toBeInTheDocument();
    expect(screen.getByText("2. Zoom sur 3 s (moyenne retirée)")).toBeInTheDocument();
    expect(screen.getByText("3. Spectrogramme (dB · fenêtre Hamming)")).toBeInTheDocument();
    expect(screen.getByText("4. Densité spectrale de puissance (Welch)")).toBeInTheDocument();
    expect(screen.getByText("5. Intensité du thrill par fenêtre")).toBeInTheDocument();
    expect(screen.getByText("6. Centroïde spectral (Hz) par fenêtre")).toBeInTheDocument();

    const table = screen.getByRole("table", {
      name: /caractéristiques calculées par fenêtre de 2 secondes/i,
    });
    expect(table).toBeInTheDocument();
    const bodyRows = table.querySelectorAll("tbody tr");
    expect(bodyRows.length).toBe(14);
  }, 20000);
});
