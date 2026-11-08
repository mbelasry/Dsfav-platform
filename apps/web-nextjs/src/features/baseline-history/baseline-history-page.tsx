import { PageTitle } from "@/components/shell/page-title";
import type { BaselineVersion } from "./data/baseline-history-api";

export function BaselineHistoryPage({ rows, patients, selectedPatient, unavailable = false }: { rows: BaselineVersion[]; patients: string[]; selectedPatient?: string; unavailable?: boolean }) {
  return (
    <section className="space-y-6">
      <PageTitle first="Historique des références" subtitle="Versions archivées et motifs de re-baseline." />
      <form action="/baseline-history" method="get" className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm"><span>Patient (idPseudo)</span><select name="idPseudo" required defaultValue={selectedPatient ?? ""} className="block min-h-11 min-w-56 rounded-lg border border-hairline bg-surface px-3"><option value="" disabled>Choisir un patient</option>{patients.map((patient) => <option key={patient} value={patient}>{patient}</option>)}</select></label>
        <button className="min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-white" type="submit">Afficher</button>
      </form>
      <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-well text-text-secondary"><tr><th className="p-3">Patient</th><th className="p-3">Verrouillée le</th><th className="p-3">Motif</th><th className="p-3">État</th><th className="p-3">Archivée le</th></tr></thead>
          <tbody>{rows.map((row, index) => <tr key={`${row.idPseudo}-${row.lockedAt}-${index}`} className="border-t border-hairline"><td className="p-3">{row.idPseudo}</td><td className="p-3">{row.lockedAt}</td><td className="p-3">{row.reason ?? "—"}</td><td className="p-3">{row.active ? "Active" : "Archivée"}</td><td className="p-3">{row.archivedAt ?? "—"}</td></tr>)}</tbody>
        </table>
        {rows.length === 0 ? <p className="p-4 text-sm text-text-secondary">{unavailable ? "Historique des références indisponible." : selectedPatient ? "Aucune version pour ce patient." : "Choisissez un patient pour afficher ses versions."}</p> : null}
      </div>
    </section>
  );
}
