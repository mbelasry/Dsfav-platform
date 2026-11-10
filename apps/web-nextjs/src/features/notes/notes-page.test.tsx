import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NotesPage } from "./notes-page";

afterEach(cleanup);

describe("Notes page", () => {
  it("[UC8] shows the selected patient's notes and follow-up intents", () => {
    render(<NotesPage
      patients={["PT-CAS-8841"]}
      selectedPatient="PT-CAS-8841"
      rows={[
        { idPseudo: "PT-CAS-8841", kind: "NOTE", createdAt: "2026-11-08T10:00:00Z", text: "Thrill stable." },
        { idPseudo: "PT-CAS-8841", kind: "FOLLOW_UP", createdAt: "2026-11-08T09:00:00Z", text: "Revoir avec le néphrologue" },
      ]}
    />);
    expect(screen.getByText("Thrill stable.")).toBeInTheDocument();
    expect(screen.getByText("Revoir avec le néphrologue")).toBeInTheDocument();
  });

  it("[UC8] shows empty state with hint to add note from patient page when patient has no notes", () => {
    render(
      <NotesPage
        patients={["PT-CAS-8841", "PT-CAS-9912"]}
        selectedPatient="PT-CAS-8841"
        rows={[]}
      />,
    );
    expect(screen.getByText("Aucune note pour ce patient.")).toBeInTheDocument();
    expect(
      screen.getByText(/Vous pouvez ajouter une note ou une intention de suivi depuis la/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /fiche du patient PT-CAS-8841/i })).toHaveAttribute(
      "href",
      "/patients/PT-CAS-8841",
    );
  });
});
