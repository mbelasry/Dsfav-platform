"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import type { UserRole } from "@/libs/auth/session";

export interface ClinicalSettingsProps {
  role: UserRole | null;
  userId: string | null;
  activeVersion: number | null;
  activeDate: string | null;
  thresholds: Record<string, number>;
  onPropose: (input: { threshold: number; confidenceNote: string }) => Promise<{ id: string }>;
  onApprove: (proposalId: string) => Promise<void>;
}

interface SettingMeta {
  label: string;
  unit?: string;
}

const SETTINGS_METADATA: Record<string, SettingMeta> = {
  deviationScore: { label: "Seuil de déviation", unit: "σ" },
  thresholdSigma: { label: "Seuil de déviation", unit: "σ" },
  pressureMinKpa: { label: "Pression minimale", unit: "kPa" },
  pressureLowKpa: { label: "Pression minimale recommandée", unit: "kPa" },
  pressureHighKpa: { label: "Pression maximale recommandée", unit: "kPa" },
  pressureMaxKpa: { label: "Pression maximale", unit: "kPa" },
  motionRmsG: { label: "Seuil de mouvement", unit: "g" },
  motionThresholdG: { label: "Seuil de mouvement", unit: "g" },
  cleanDurationSec: { label: "Durée propre minimale", unit: "s" },
  cleanTimeMinSec: { label: "Durée propre minimale", unit: "s" },
  durationSec: { label: "Durée d'acquisition", unit: "s" },
  captureDurationSec: { label: "Durée d'acquisition", unit: "s" },
  batteryWarningPct: { label: "Alerte batterie", unit: "%" },
  batteryWarnPct: { label: "Alerte batterie", unit: "%" },
  batteryBlockPct: { label: "Blocage batterie", unit: "%" },
  gainTolerancePct: { label: "Tolérance d'écart de gain", unit: "%" },
  consecutiveAlerts: { label: "Alertes consécutives requises", unit: "séances" },
  stdFloorPct: { label: "Plancher d'écart-type", unit: "%" },
};

function thresholdLabel(key: string): string {
  return (
    SETTINGS_METADATA[key]?.label ??
    key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (letter) => letter.toUpperCase())
  );
}

function formatSettingValue(key: string, value: number): string {
  const meta = SETTINGS_METADATA[key];
  const formatted = Number(value).toString().replace(".", ",");
  return meta?.unit ? `${formatted} ${meta.unit}` : formatted;
}

export function ClinicalSettings({
  role,
  userId,
  activeVersion,
  activeDate,
  thresholds,
  onPropose,
  onApprove,
}: ClinicalSettingsProps) {
  const [threshold, setThreshold] = useState(String(thresholds.deviationScore ?? thresholds.thresholdSigma ?? ""));
  const [confidenceNote, setConfidenceNote] = useState("");
  const [proposalId, setProposalId] = useState("");
  const [proposalAuthorId, setProposalAuthorId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (role !== "NEPHROLOGIST" && role !== "ADMIN") {
    return (
      <p role="alert" className="rounded-xl border border-hairline bg-surface p-4 text-sm text-text-primary">
        Accès réservé au néphrologue et à l’administrateur.
      </p>
    );
  }

  async function propose(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(threshold);
    if (role !== "NEPHROLOGIST" || !Number.isFinite(parsed) || parsed <= 0 || !confidenceNote.trim()) return;
    setIsSaving(true);
    setError(null);
    setStatus(null);
    try {
      const proposal = await onPropose({ threshold: parsed, confidenceNote: confidenceNote.trim() });
      setProposalId(proposal.id);
      setProposalAuthorId(userId);
      setStatus(`Brouillon ${proposal.id} enregistré, en attente d’un autre néphrologue.`);
      setConfidenceNote("");
    } catch {
      setError("La proposition n’a pas pu être enregistrée.");
    } finally {
      setIsSaving(false);
    }
  }

  async function approve() {
    if (role !== "NEPHROLOGIST" || !proposalId.trim() || proposalAuthorId === userId) return;
    setIsSaving(true);
    setError(null);
    setStatus(null);
    try {
      await onApprove(proposalId.trim());
      setStatus("Configuration validée. L’événement d’audit a été enregistré.");
      setProposalId("");
      setProposalAuthorId(null);
    } catch {
      setError("La validation a échoué. Vérifiez le brouillon et le rôle du relecteur.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-text-primary">Paramètres cliniques</h1>
        <p className="mt-2 text-sm text-text-secondary">Les seuils sont des paramètres à valider au banc.</p>
      </header>

      <Card className="space-y-5">
        <h2 className="text-lg font-semibold text-text-primary">Configuration active</h2>
        <p className="text-sm text-text-secondary">
          {activeVersion === null ? "Aucune configuration active." : `Version ${activeVersion}`}
          {activeDate ? ` · ${new Date(activeDate).toLocaleDateString("fr-FR")}` : ""}
        </p>
        {Object.entries(thresholds).length ? (
          <dl className="divide-y divide-hairline">
            {Object.entries(thresholds).map(([key, value]) => (
              <div key={key} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <dt className="text-sm font-medium text-text-primary">{thresholdLabel(key)}</dt>
                <dd className="flex items-center gap-3 text-sm text-text-secondary">
                  <span className="font-tabular font-medium text-text-primary">{formatSettingValue(key, value)}</span>
                  <span className="rounded-full bg-warning-tint px-3 py-1 text-xs font-medium text-warning-text">
                    À calibrer au banc
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        ) : <p className="text-sm text-text-secondary">Aucun seuil disponible dans la configuration active.</p>}

        {role === "ADMIN" ? (
          <p className="border-t border-hairline pt-4 text-sm text-text-secondary">Brouillons : à venir</p>
        ) : (
          <>
            <form onSubmit={propose} className="space-y-4 border-t border-hairline pt-4">
              <div className="space-y-1">
                <label htmlFor="deviation-threshold" className="text-sm font-medium text-text-primary">
                  Nouveau seuil de déviation (écarts-types)
                </label>
                <input
                  id="deviation-threshold"
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  value={threshold}
                  onChange={(event) => setThreshold(event.target.value)}
                  className="w-full max-w-xs rounded-xl border border-hairline bg-surface px-3 py-2 text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="threshold-confidence-note" className="text-sm font-medium text-text-primary">
                  Note de confiance et motif
                </label>
                <textarea
                  id="threshold-confidence-note"
                  required
                  rows={3}
                  value={confidenceNote}
                  onChange={(event) => setConfidenceNote(event.target.value)}
                  className="w-full rounded-xl border border-hairline bg-surface px-3 py-2 text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                />
              </div>
              <button type="submit" disabled={isSaving || !confidenceNote.trim()} className="rounded-full border border-hairline px-4 py-2 text-sm font-medium text-text-primary disabled:opacity-50">
                {isSaving ? "Enregistrement…" : "Enregistrer le brouillon"}
              </button>
            </form>

            <div className="space-y-3 border-t border-hairline pt-4">
              <label htmlFor="threshold-proposal-id" className="block text-sm font-medium text-text-primary">
                Identifiant du brouillon à valider
              </label>
              <input
                id="threshold-proposal-id"
                value={proposalId}
                onChange={(event) => {
                  setProposalId(event.target.value);
                  setProposalAuthorId(null);
                }}
                className="w-full max-w-xl rounded-xl border border-hairline bg-surface px-3 py-2 text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              />
              <button type="button" onClick={() => void approve()} disabled={isSaving || !proposalId.trim() || proposalAuthorId === userId} className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                {isSaving ? "Validation…" : "Valider la configuration"}
              </button>
              {proposalAuthorId === userId && proposalAuthorId !== null ? (
                <p className="text-sm text-critical-text">Un autre néphrologue doit valider ce brouillon.</p>
              ) : null}
            </div>
          </>
        )}

        {error ? <p role="alert" className="text-sm text-critical-text">{error}</p> : null}
        {status ? <p role="status" className="break-words text-sm text-text-secondary">{status}</p> : null}
      </Card>
    </div>
  );
}
