"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { ThrillLongitudinalPanel } from "@/components/charts/thrill-longitudinal-panel";
import { formatSessionDate } from "../model/format";
import type { SessionView } from "../model/types";

export interface PatientLongitudinalViewProps {
  sessions: SessionView[];
}

export function PatientLongitudinalView({ sessions }: PatientLongitudinalViewProps) {
  const withAnalysis = sessions.filter(
    (s) => s.status !== "REJECTED_QUALITY" && Boolean(s.thrillAnalysis),
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    withAnalysis.at(-1)?.measurementId ?? null,
  );

  if (withAnalysis.length === 0) {
    return (
      <Card>
        <p className="text-sm text-text-secondary">
          Aucune séance avec analyse vibratoire complète (6 graphiques) disponible pour le moment.
          Importez un enregistrement FAV-ESP32-01 ou un fichier .txt pour afficher les courbes.
        </p>
      </Card>
    );
  }

  const activeSession =
    withAnalysis.find((s) => s.measurementId === selectedId) ?? withAnalysis[withAnalysis.length - 1]!;

  return (
    <div className="space-y-4">
      {withAnalysis.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-text-label">Séance inspectée :</span>
          {withAnalysis.map((s, idx) => {
            const label = formatSessionDate(s.recordedAt) ?? `Séance ${idx + 1}`;
            const isSelected = s.measurementId === activeSession.measurementId;
            return (
              <button
                key={s.measurementId}
                type="button"
                onClick={() => setSelectedId(s.measurementId)}
                className={`min-h-9 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "border-dark bg-dark text-white"
                    : "border-hairline bg-surface text-text-secondary hover:bg-well"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}

      <ThrillLongitudinalPanel analysis={activeSession.thrillAnalysis} />
    </div>
  );
}
