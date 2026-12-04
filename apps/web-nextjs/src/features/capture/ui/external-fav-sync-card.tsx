"use client";

import { useRef, useState } from "react";
import { CloudDownload, FileText, RefreshCw, Upload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PillButton } from "@/components/ui/pill-button";
import { formatDateTime } from "@/libs/format/datetime";
import type {
  ApiMeasurementResult,
  CaptureResult,
  ExternalFavRecordingItem,
  ExternalFavRecordingsResponse,
} from "../model/types";

export interface ExternalFavSyncCardProps {
  idPseudo: string | null;
  initialData: ExternalFavRecordingsResponse;
  onRefresh: (deviceCode?: string) => Promise<ExternalFavRecordingsResponse>;
  onImportExternal: (input: {
    idPseudo: string;
    recordingId?: number;
    deviceCode?: string;
  }) => Promise<ApiMeasurementResult>;
  onImportTxt: (input: {
    idPseudo: string;
    txtContent: string;
    fsHz?: number;
  }) => Promise<ApiMeasurementResult>;
  onImportedResult: (result: CaptureResult) => void;
}

function formatFr(value: number, digits = 3): string {
  return Number.isFinite(value) ? value.toFixed(digits).replace(".", ",") : "—";
}

export function mapApiMeasurementToCaptureResult(
  idPseudo: string,
  dto: ApiMeasurementResult,
): CaptureResult {
  const rmsBase = dto.features.rms;
  const freqBase = dto.features.dominant_freq_hz;
  return {
    status: dto.status,
    idPseudo,
    cleanDurationSec: dto.quality_gate.clean_duration_sec,
    artifactPct: dto.quality_gate.artifact_ratio_pct,
    meanPressureKpa: dto.quality_gate.avg_pressure_kpa,
    rmsG: rmsBase,
    peakFreqHz: freqBase,
    stenosisRatio: dto.features.stenosis_ratio,
    deviationScore: dto.baseline_comparison.deviation_score,
    threshold: 3.4,
    attemptsCount: 1,
    explanation: dto.baseline_comparison.clinical_explanation,
    stftPreview: dto.stft_preview ?? [],
    thrillAnalysis: dto.thrill_analysis ?? null,
    aiOpinion: dto.aiOpinion ?? null,
  };
}

export function ExternalFavSyncCard({
  idPseudo,
  initialData,
  onRefresh,
  onImportExternal,
  onImportTxt,
  onImportedResult,
}: ExternalFavSyncCardProps) {
  const [serverData, setServerData] = useState<ExternalFavRecordingsResponse>(initialData);
  const [activeTab, setActiveTab] = useState<"server" | "txt">("server");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [importingId, setImportingId] = useState<number | "latest" | "txt" | null>(null);
  const [confirmReassignRec, setConfirmReassignRec] = useState<ExternalFavRecordingItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fsHzInput, setFsHzInput] = useState<string>("1560");
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [txtBuffer, setTxtBuffer] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleRefresh() {
    setIsRefreshing(true);
    setErrorMessage(null);
    try {
      const next = await onRefresh("FAV-ESP32-01");
      setServerData(next);
    } catch {
      setErrorMessage("Impossible d’actualiser la liste du serveur FAV.");
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleImportRecording(recordingId?: number, alreadyForCurrent = false) {
    if (!idPseudo) {
      setErrorMessage("Sélectionnez d’abord un patient pseudonymisé.");
      return;
    }
    setConfirmReassignRec(null);
    setImportingId(recordingId ?? "latest");
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const apiRes = await onImportExternal({
        idPseudo,
        recordingId,
        deviceCode: "FAV-ESP32-01",
      });
      onImportedResult(mapApiMeasurementToCaptureResult(idPseudo, apiRes));
      setSuccessMessage(
        alreadyForCurrent
          ? `Séance déjà rattachée au dossier ${idPseudo} · analyse affichée ci-dessous.`
          : `Mesure enregistrée pour ${idPseudo} · analyse affichée ci-dessous.`,
      );
      const next = await onRefresh("FAV-ESP32-01").catch(() => null);
      if (next) setServerData(next);
    } catch {
      setErrorMessage("L’importation de l’enregistrement distant a échoué.");
    } finally {
      setImportingId(null);
    }
  }

  function handleRecordingClick(rec: ExternalFavRecordingItem) {
    if (!idPseudo) {
      setErrorMessage("Sélectionnez d’abord un patient pseudonymisé.");
      return;
    }
    const assigned = rec.assignedPatients ?? [];
    const assignedToCurrent = assigned.includes(idPseudo);
    const assignedToOther = assigned.length > 0 && !assignedToCurrent;
    if (assignedToOther) {
      setConfirmReassignRec(rec);
      return;
    }
    void handleImportRecording(rec.id, assignedToCurrent);
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedLabel(file.name);
    const text = await file.text();
    setTxtBuffer(text);
    setErrorMessage(null);
  }

  async function handleImportTxt() {
    if (!idPseudo) {
      setErrorMessage("Sélectionnez d’abord un patient pseudonymisé.");
      return;
    }
    if (!txtBuffer) {
      setErrorMessage("Sélectionnez d’abord un fichier .txt issu du capteur.");
      return;
    }
    const parsedFs = Number.parseFloat(fsHzInput.replace(",", "."));
    setImportingId("txt");
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const apiRes = await onImportTxt({
        idPseudo,
        txtContent: txtBuffer,
        fsHz: Number.isFinite(parsedFs) && parsedFs > 0 ? parsedFs : 1560,
      });
      onImportedResult(mapApiMeasurementToCaptureResult(idPseudo, apiRes));
      setSuccessMessage(`Fichier .txt analysé et enregistré pour ${idPseudo}.`);
    } catch {
      setErrorMessage("Impossible d’analyser ce fichier .txt (vérifiez le format en mg).");
    } finally {
      setImportingId(null);
    }
  }

  const recordings: ExternalFavRecordingItem[] = serverData.recordings ?? [];

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-text-primary">
              Synchronisation capteur & import .txt
            </h2>
            {serverData.connected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-normal-tint px-2.5 py-0.5 text-xs font-semibold text-normal-text">
                <span className="h-2 w-2 rounded-full bg-normal-text" aria-hidden="true" />
                Connecté · FAV-ESP32-01
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-tint px-2.5 py-0.5 text-xs font-semibold text-warning-text">
                Hors ligne
              </span>
            )}
          </div>
          <p className="text-xs text-text-secondary">
            Récupérez les acquisitions 15 s (1 000 Hz) depuis le serveur FAV ou importez un relevé brut .txt (1 560 Hz).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <div className="inline-flex max-w-full rounded-full bg-well p-1 text-[11px] sm:text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("server")}
              className={`min-h-9 rounded-full px-2.5 sm:px-3 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "server"
                  ? "bg-surface text-text-primary shadow-2xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <span className="sm:hidden">Serveur FAV</span>
              <span className="hidden sm:inline">Serveur FAV-ESP32-01</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("txt")}
              className={`min-h-9 rounded-full px-2.5 sm:px-3 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "txt"
                  ? "bg-surface text-text-primary shadow-2xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Fichier .txt
            </button>
          </div>
        </div>
      </div>

      {!idPseudo ? (
        <p className="rounded-[14px] bg-well px-4 py-3 text-xs text-text-secondary">
          Sélectionnez d’abord un patient pseudonymisé ci-dessus pour rattacher une mesure importée.
        </p>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="rounded-[14px] bg-critical-tint px-4 py-3 text-xs font-medium text-critical-text">
          {errorMessage}
        </p>
      ) : null}

      {successMessage ? (
        <p role="status" className="rounded-[14px] bg-normal-tint px-4 py-3 text-xs font-medium text-normal-text">
          {successMessage}
        </p>
      ) : null}

      {activeTab === "server" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-text-muted">
              {serverData.connected
                ? `${recordings.length} enregistrement(s) disponible(s) sur le serveur FAV`
                : serverData.errorMessage ?? "Serveur FAV externe indisponible"}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <PillButton
                variant="secondary"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} aria-hidden="true" />
                Actualiser
              </PillButton>
              <PillButton
                variant="primary"
                size="sm"
                onClick={() => handleImportRecording(undefined)}
                disabled={!idPseudo || !serverData.connected || importingId !== null}
              >
                <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
                {importingId === "latest" ? "Importation…" : "Importer le dernier"}
              </PillButton>
            </div>
          </div>

          {recordings.length > 0 ? (
            <>
              <ul className="space-y-2.5 sm:hidden">
                {recordings.slice(0, 6).map((rec, idx) => {
                  const formattedDate = formatDateTime(rec.recorded_at) ?? "Date inconnue";
                  const isBusy = importingId === rec.id;
                  const assigned = rec.assignedPatients ?? [];
                  const assignedToCurrent = Boolean(idPseudo && assigned.includes(idPseudo));
                  const assignedToOther = assigned.length > 0 && !assignedToCurrent;
                  return (
                    <li
                      key={rec.id}
                      className="rounded-[16px] border border-hairline bg-well/50 p-3 space-y-2 text-xs font-tabular"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-text-primary">#{rec.id}</span>
                          {idx === 0 ? (
                            <span className="rounded-full bg-dark px-2 py-0.5 text-[10px] font-semibold text-white">
                              Dernier
                            </span>
                          ) : null}
                          {assigned.length === 0 ? (
                            <span className="rounded-full bg-primary-tint px-2 py-0.5 text-[10px] font-semibold text-primary">
                              Non assigné
                            </span>
                          ) : (
                            <span className="rounded-full bg-normal-tint px-2 py-0.5 font-mono text-[10px] font-semibold text-normal-text">
                              {assigned.join(", ")}
                            </span>
                          )}
                        </div>
                        <span className="text-text-secondary">{formatFr(rec.rms_g, 4)} g</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-text-muted">{formattedDate}</span>
                        {confirmReassignRec?.id === rec.id && idPseudo ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConfirmReassignRec(null)}
                              className="min-h-9 rounded-full border border-hairline bg-surface px-2.5 text-xs font-medium text-text-secondary hover:bg-well cursor-pointer"
                            >
                              Annuler
                            </button>
                            <button
                              type="button"
                              disabled={importingId !== null}
                              onClick={() => void handleImportRecording(rec.id, false)}
                              className="min-h-9 rounded-full bg-warning-text px-3 text-xs font-semibold text-white hover:opacity-90 cursor-pointer whitespace-nowrap"
                            >
                              Confirmer ({idPseudo})
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!idPseudo || importingId !== null}
                            onClick={() => handleRecordingClick(rec)}
                            className="min-h-9 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-medium text-text-primary hover:bg-well disabled:opacity-50 cursor-pointer whitespace-nowrap"
                          >
                            {isBusy
                              ? "Analyse…"
                              : assignedToCurrent
                                ? "Afficher"
                                : assignedToOther
                                  ? "Associer aussi"
                                  : "Associer"}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="hidden sm:block overflow-x-auto rounded-[16px] border border-hairline">
                <table className="w-full text-left text-xs font-tabular">
                <caption className="sr-only">Enregistrements disponibles sur le serveur FAV</caption>
                <thead className="bg-well text-text-label">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">ID</th>
                    <th scope="col" className="px-3 py-2 font-medium">Date</th>
                    <th scope="col" className="px-3 py-2 font-medium">Patient assigné</th>
                    <th scope="col" className="hidden lg:table-cell px-3 py-2 font-medium">Signal</th>
                    <th scope="col" className="px-3 py-2 font-medium">RMS</th>
                    <th scope="col" className="hidden md:table-cell px-3 py-2 font-medium">Crête</th>
                    <th scope="col" className="px-3 py-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {recordings.slice(0, 6).map((rec, idx) => {
                    const formattedDate = formatDateTime(rec.recorded_at) ?? "Date inconnue";
                    const isBusy = importingId === rec.id;
                    const assigned = rec.assignedPatients ?? [];
                    const assignedToCurrent = Boolean(idPseudo && assigned.includes(idPseudo));
                    const assignedToOther = assigned.length > 0 && !assignedToCurrent;
                    return (
                      <tr key={rec.id} className="hover:bg-well/50">
                        <th scope="row" className="px-3 py-2 font-medium text-text-primary whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            #{rec.id}
                            {idx === 0 ? (
                              <span className="rounded-full bg-dark px-2 py-0.5 text-[10px] font-semibold text-white">
                                Dernier
                              </span>
                            ) : null}
                          </span>
                        </th>
                        <td className="px-3 py-2 text-text-secondary whitespace-nowrap">
                          {formattedDate}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          {assigned.length === 0 ? (
                            <span className="inline-flex rounded-full bg-primary-tint px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                              Non assigné
                            </span>
                          ) : assignedToCurrent ? (
                            <span className="inline-flex rounded-full bg-normal-tint px-2.5 py-0.5 font-mono text-[11px] font-semibold text-normal-text">
                              {assigned.join(", ")}
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-warning-tint px-2.5 py-0.5 font-mono text-[11px] font-semibold text-warning-text">
                              {assigned.join(", ")}
                            </span>
                          )}
                        </td>
                        <td className="hidden lg:table-cell px-3 py-2 text-text-secondary whitespace-nowrap">
                          {rec.sample_count.toLocaleString("fr-FR")} éch. · {rec.fs_hz} Hz ({rec.bandpass_low_hz}–{rec.bandpass_high_hz} Hz)
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">{formatFr(rec.rms_g, 4)} g</td>
                        <td className="hidden md:table-cell px-3 py-2 whitespace-nowrap">{formatFr(rec.peak_g, 4)} g</td>
                        <td className="px-3 py-2 text-right">
                          {confirmReassignRec?.id === rec.id && idPseudo ? (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmReassignRec(null)}
                                className="min-h-9 rounded-full border border-hairline bg-surface px-2.5 text-xs font-medium text-text-secondary hover:bg-well cursor-pointer"
                              >
                                Annuler
                              </button>
                              <button
                                type="button"
                                disabled={importingId !== null}
                                onClick={() => void handleImportRecording(rec.id, false)}
                                className="min-h-9 rounded-full bg-warning-text px-3 text-xs font-semibold text-white hover:opacity-90 cursor-pointer whitespace-nowrap"
                              >
                                Confirmer ({idPseudo})
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!idPseudo || importingId !== null}
                              onClick={() => handleRecordingClick(rec)}
                              className="min-h-9 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-medium text-text-primary hover:bg-well disabled:opacity-50 cursor-pointer whitespace-nowrap"
                            >
                              {isBusy
                                ? "Analyse…"
                                : assignedToCurrent
                                  ? "Afficher"
                                  : assignedToOther
                                    ? `Associer à ${idPseudo}`
                                    : `Associer (${idPseudo ?? "—"})`}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          ) : (
            <div className="rounded-[16px] bg-well p-4 text-xs text-text-secondary">
              {serverData.connected
                ? "Aucun enregistrement trouvé pour ce capteur. Cliquez sur Actualiser après une nouvelle capture."
                : "Vérifiez la connexion réseau ou utilisez l’onglet Fichier .txt pour analyser un export local."}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end rounded-[16px] bg-well p-4">
          <div className="sm:col-span-6 space-y-1.5">
            <label htmlFor="txt-signal-input" className="block text-xs font-medium text-text-label">
              Fichier d’acquisition (.txt en mg)
            </label>
            <input
              ref={fileInputRef}
              id="txt-signal-input"
              type="file"
              accept=".txt,text/plain"
              onChange={handleFileChange}
              className="sr-only"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="txt-signal-input"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hairline bg-surface px-4 text-xs font-medium text-text-primary hover:bg-canvas cursor-pointer whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Choisir un fichier .txt
              </label>
              <span className="text-xs text-text-secondary truncate max-w-[200px]">
                {selectedLabel ?? "Aucun fichier sélectionné"}
              </span>
            </div>
          </div>

          <div className="sm:col-span-3 space-y-1.5">
            <label htmlFor="txt-fs-hz" className="block text-xs font-medium text-text-label">
              Fréquence (Hz)
            </label>
            <input
              id="txt-fs-hz"
              type="text"
              inputMode="decimal"
              value={fsHzInput}
              onChange={(e) => setFsHzInput(e.target.value)}
              className="min-h-11 w-full rounded-[14px] border border-hairline bg-surface px-3 text-sm text-text-primary font-tabular"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end">
            <PillButton
              variant="primary"
              size="md"
              onClick={handleImportTxt}
              disabled={!idPseudo || !txtBuffer || importingId !== null}
              className="w-full sm:w-auto whitespace-nowrap shrink-0"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {importingId === "txt" ? "Analyse…" : "Analyser le fichier"}
            </PillButton>
          </div>
        </div>
      )}
    </Card>
  );
}
