import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NotesPage } from "./notes-page";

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
});
