import Link from "next/link";
import { PageTitle } from "@/components/shell/page-title";
import { formatSessionDate } from "@/features/patients/model/format";
import { NotesComposer, type AddNoteForPatient } from "./notes-composer";

export interface ClinicalNoteRow {
  idPseudo: string;
  kind: "NOTE" | "FOLLOW_UP";
  createdAt: string;
  text?: string;
}

export function NotesPage({
  rows,
  patients,
  selectedPatient,
  unavailable = false,
  onAddNote,
}: {
  rows: ClinicalNoteRow[];
  patients: string[];
  selectedPatient?: string;
  unavailable?: boolean;
  /** Present only for roles allowed to write notes */
  onAddNote?: AddNoteForPatient;
}) {
  const currentPatient = selectedPatient || (patients.length > 0 ? patients[0] : undefined);

  return (
    <section className="space-y-6">
      <PageTitle first="Notes et suivis" subtitle="Notes cliniques et intentions de suivi des patients." />
      <form action="/notes" method="get" className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm">
          <span>Patient (idPseudo)</span>
          <select
            name="idPseudo"
            required
            defaultValue={currentPatient ?? ""}
            className="block min-h-11 min-w-56 rounded-lg border border-hairline bg-surface px-3"
          >
            <option value="" disabled>
              Choisir un patient
            </option>
            {patients.map((patient) => (
              <option key={patient} value={patient}>
                {patient}
              </option>
            ))}
          </select>
        </label>
        <button className="min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-white" type="submit">
          Afficher
        </button>
      </form>
      {onAddNote && currentPatient && !unavailable ? (
        <NotesComposer key={currentPatient} idPseudo={currentPatient} onAddNote={onAddNote} />
      ) : null}
      <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-well text-text-secondary">
            <tr>
              <th className="p-3">Patient</th>
              <th className="p-3">Type</th>
              <th className="p-3">Note</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.idPseudo}-${row.createdAt}-${index}`} className="border-t border-hairline">
                <td className="p-3 font-mono text-xs whitespace-nowrap">
                  <Link href={`/patients/${row.idPseudo}`} className="text-primary underline-offset-4 hover:underline">
                    {row.idPseudo}
                  </Link>
                </td>
                <td className="p-3 whitespace-nowrap">{row.kind === "NOTE" ? "Note clinique" : "Intention de suivi"}</td>
                <td className="p-3">{row.text ?? "—"}</td>
                <td className="p-3 font-tabular text-xs whitespace-nowrap">{formatSessionDate(row.createdAt) ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? (
          <div className="p-6 text-sm text-text-secondary">
            {unavailable ? (
              <p>Notes et suivis indisponibles.</p>
            ) : currentPatient ? (
              <div className="space-y-1.5">
                <p className="font-medium text-text-primary">Aucune note pour ce patient.</p>
                <p className="text-xs text-text-muted">
                  Vous pouvez ajouter une note ou une intention de suivi depuis la{" "}
                  <Link
                    href={`/patients/${currentPatient}`}
                    className="text-primary underline underline-offset-4"
                  >
                    fiche du patient {currentPatient}
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <p>Aucun patient disponible dans la file.</p>
            )}
          </div>
        ) : null}
      </div>
      <p className="text-xs text-text-secondary">
        Une intention de suivi ne crée pas de demande d’examen. Elle se documente depuis la fiche du patient, liée à une mesure.
      </p>
    </section>
  );
}
