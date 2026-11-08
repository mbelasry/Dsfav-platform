import { PageTitle } from "@/components/shell/page-title";

export interface BenchHistoryRow {
  sessionId: string;
  createdAt: string;
  revealed: boolean;
  concordance?: string | null;
}

export function BenchHistoryPage({ rows, unavailable = false }: { rows: BenchHistoryRow[]; unavailable?: boolean }) {
  return (
    <section className="space-y-6">
      <PageTitle first="Historique du banc" subtitle="Séances d’entraînement et concordance après révélation." />
      <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-well text-text-secondary"><tr><th className="p-3">Séance</th><th className="p-3">Date</th><th className="p-3">Révélation</th><th className="p-3">Concordance</th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.sessionId} className="border-t border-hairline"><td className="p-3">{row.sessionId}</td><td className="p-3">{row.createdAt}</td><td className="p-3">{row.revealed ? "Révélée" : "En attente"}</td><td className="p-3">{row.revealed ? row.concordance ?? "Indisponible" : "Non révélée"}</td></tr>)}</tbody>
        </table>
        {rows.length === 0 ? <p className="p-4 text-sm text-text-secondary">{unavailable ? "Historique du banc indisponible." : "Aucune séance disponible."}</p> : null}
      </div>
      <p className="text-xs text-text-secondary">Simulation sur banc, pas de donnée patient.</p>
    </section>
  );
}
