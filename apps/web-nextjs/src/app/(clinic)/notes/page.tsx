import { NotesPage } from "@/features/notes/notes-page";
import { getPatientNotesAndFollowUps } from "@/features/notes/data/notes-api";
import { getPatients } from "@/features/patients/data/patients-api";
import type { ClinicalNoteRow } from "@/features/notes/notes-page";

export default async function NotesRoute({ searchParams }: { searchParams: Promise<{ idPseudo?: string }> }) {
  const { idPseudo } = await searchParams;
  let patients: string[] = [];
  let rows: ClinicalNoteRow[] = [];
  let unavailable = false;
  try {
    patients = (await getPatients()).map((patient) => patient.idPseudo);
    if (idPseudo) rows = await getPatientNotesAndFollowUps(idPseudo);
  } catch {
    unavailable = true;
  }
  return <NotesPage rows={rows} patients={patients} selectedPatient={idPseudo} unavailable={unavailable} />;
}
