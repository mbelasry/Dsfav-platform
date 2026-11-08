import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AuditLogPage, UserListPage } from "./admin-pages";

describe("Admin pages", () => {
  afterEach(cleanup);

  it("[PSEUDO-SCAN] audit rows expose actor role and sanitized calibration details only", () => {
    render(<AuditLogPage rows={[{
      id: "audit-1",
      action: "DEVICE_CALIBRATED",
      entity: "Device",
      entityId: "device-1",
      actorRole: "ADMIN",
      at: "2026-11-08T10:00:00Z",
      after: { calibrationGain: 1.02, reason: "Contrôle au banc" },
    }]} />);
    const table = screen.getByRole("table");
    expect(within(table).getByText("ADMIN")).toBeInTheDocument();
    expect(within(table).getByText("device-1")).toBeInTheDocument();
    expect(within(table).getByText("calibrationGain: 1.02 · reason: Contrôle au banc")).toBeInTheDocument();
    expect(within(table).queryByText(/@|nom|courriel/i)).not.toBeInTheDocument();
  });

  it("[PSEUDO-SCAN] user list renders role and status without account identifiers", () => {
    render(<UserListPage rows={[{ role: "ADMIN", status: "ACTIVE" }]} />);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Rôle", "État"]);
    expect(within(table).getByText("ADMIN")).toBeInTheDocument();
    expect(within(table).getByText("ACTIVE")).toBeInTheDocument();
  });
});
