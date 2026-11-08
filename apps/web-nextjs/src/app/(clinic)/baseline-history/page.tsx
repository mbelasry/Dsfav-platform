import { BaselineHistoryPage } from "@/features/baseline-history/baseline-history-page";
import { getPatientBaselineVersions } from "@/features/baseline-history/data/baseline-history-api";
import { getPatients } from "@/features/patients/data/patients-api";
import type { BaselineVersion } from "@/features/baseline-history/data/baseline-history-api";

export default async function BaselineHistoryRoute({ searchParams }: { searchParams: Promise<{ idPseudo?: string }> }) {
  const { idPseudo } = await searchParams;
  let patients: string[] = [];
  let rows: BaselineVersion[] = [];
  let unavailable = false;
  try {
    patients = (await getPatients()).map((patient) => patient.idPseudo);
    if (idPseudo) rows = await getPatientBaselineVersions(idPseudo);
  } catch {
    unavailable = true;
  }
  return <BaselineHistoryPage rows={rows} patients={patients} selectedPatient={idPseudo} unavailable={unavailable} />;
}
