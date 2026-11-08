import { PageTitle } from "@/components/shell/page-title";

export interface ClinicalNoteRow {
  idPseudo: string;
  kind: "NOTE" | "FOLLOW_UP";
  createdAt: string;
  text?: string;
}

export function NotesPage({ rows, patients, selectedPatient, unavailable = false }: { rows: ClinicalNoteRow[]; patients: string[]; selectedPatient?: string; unavailable?: boolean }) {
  return (
    <section className="space-y-6">
      <PageTitle first="Notes et suivis" subtitle="Notes cliniques et intentions de suivi des patients." />
      <form action="/notes" method="get" className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm"><span>Patient (idPseudo)</span><select name="idPseudo" required defaultValue={selectedPatient ?? ""} className="block min-h-11 min-w-56 rounded-lg border border-hairline bg-surface px-3"><option value="" disabled>Choisir un patient</option>{patients.map((patient) => <option key={patient} value={patient}>{patient}</option>)}</select></label>
        <button className="min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-white" type="submit">Afficher</button>
      </form>
      <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-well text-text-secondary"><tr><th className="p-3">Patient</th><th className="p-3">Type</th><th className="p-3">Note</th><th className="p-3">Date</th></tr></thead>
          <tbody>{rows.map((row, index) => <tr key={`${row.idPseudo}-${row.createdAt}-${index}`} className="border-t border-hairline"><td className="p-3">{row.idPseudo}</td><td className="p-3">{row.kind === "NOTE" ? "Note clinique" : "Intention de suivi"}</td><td className="p-3">{row.text ?? "—"}</td><td className="p-3">{row.createdAt}</td></tr>)}</tbody>
        </table>
        {rows.length === 0 ? <p className="p-4 text-sm text-text-secondary">{unavailable ? "Notes et suivis indisponibles." : selectedPatient ? "Aucun élément pour ce patient." : "Choisissez un patient pour afficher ses notes et suivis."}</p> : null}
      </div>
      <p className="text-xs text-text-secondary">Une intention de suivi ne crée pas de demande d’examen.</p>
    </section>
  );
}
