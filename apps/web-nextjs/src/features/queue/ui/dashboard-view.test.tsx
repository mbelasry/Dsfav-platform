import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DashboardView } from "./dashboard-view";
import type { ApiQueueItem } from "../model/types";

afterEach(cleanup);

const DISCLAIMER =
  "Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.";

function queueItem(overrides: Partial<ApiQueueItem> = {}): ApiQueueItem {
  return {
    measurementId: "m-1",
    idPseudo: "PT-CAS-8841",
    deviceId: "9f2a0d7e-16f4-4a4a-9a1b-1a0f2c3d4e5f",
    operatorId: "usr-nurse-01",
    status: "UNUSUAL_EVOLUTION",
    recordedAt: "2026-11-03T07:52:00",
    disclaimer: DISCLAIMER,
    ...overrides,
  };
}

describe("DashboardView", () => {
  it("[DISCLAIMER] dashboard shows the verbatim clinical disclaimer", () => {
    render(<DashboardView queue={[]} />);

    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
    expect(
      screen.getByText(
        "Aucune mesure aujourd’hui. Les patients apparaissent ici dès la première mesure.",
      ),
    ).toBeInTheDocument();
  });

  it("[UC9] queue rows keep UNUSUAL_EVOLUTION on the amber pill only", () => {
    render(
      <DashboardView
        queue={[
          queueItem(),
          queueItem({
            measurementId: "m-2",
            idPseudo: "PT-CAS-5530",
            status: "TO_CONFIRM",
            recordedAt: "2026-11-03T07:40:00",
          }),
        ]}
      />,
    );

    const unusual = screen.getByText("Évolution inhabituelle").closest("[role='status']");
    expect(unusual).toHaveClass("bg-warning-tint");

    const toConfirm = screen.getByText("À confirmer").closest("[role='status']");
    expect(toConfirm).not.toHaveClass("bg-warning-tint");
    expect(toConfirm).toHaveClass("bg-well");
  });
});
