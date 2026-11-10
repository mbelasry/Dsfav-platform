import { Suspense } from "react";
import { connection } from "next/server";
import { PageSkeleton } from "@/components/shell/page-skeleton";
import { NotesPage } from "@/features/notes/notes-page";
import { getPatientNotesAndFollowUps } from "@/features/notes/data/notes-api";
import { getPatients } from "@/features/patients/data/patients-api";
import type { ClinicalNoteRow } from "@/features/notes/notes-page";
import { addPatientNoteAction } from "../patients/[idPseudo]/actions";

export default function NotesRoute({ searchParams }: { searchParams: Promise<{ idPseudo?: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NotesData searchParams={searchParams} />
    </Suspense>
  );
}

async function NotesData({ searchParams }: { searchParams: Promise<{ idPseudo?: string }> }) {
  await connection();
  const { idPseudo } = await searchParams;
  let patients: string[] = [];
  let rows: ClinicalNoteRow[] = [];
  let unavailable = false;
  let selectedPatient = idPseudo;
  try {
    patients = (await getPatients()).map((patient) => patient.idPseudo);
    if (!selectedPatient && patients.length > 0) {
      selectedPatient = patients[0];
    }
    if (selectedPatient) {
      rows = await getPatientNotesAndFollowUps(selectedPatient);
    }
  } catch {
    unavailable = true;
  }
  return (
    <NotesPage
      rows={rows}
      patients={patients}
      selectedPatient={selectedPatient}
      unavailable={unavailable}
      onAddNote={addPatientNoteAction}
    />
  );
}
