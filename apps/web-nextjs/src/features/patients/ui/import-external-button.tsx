"use client";

import { useState } from "react";
import { CloudDownload } from "lucide-react";
import { PillButton } from "@/components/ui/pill-button";
import type { ImportExternalAction } from "../model/types";

export interface ImportExternalButtonProps {
  idPseudo: string;
  onImportLatestExternal: ImportExternalAction;
}

export function ImportExternalButton({
  idPseudo,
  onImportLatestExternal,
}: ImportExternalButtonProps) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setBusy(true);
    setDone(false);
    setError(null);
    try {
      await onImportLatestExternal(idPseudo);
      setDone(true);
    } catch {
      setError("Serveur FAV indisponible");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <PillButton
        variant="secondary"
        size="sm"
        onClick={handleClick}
        disabled={busy}
        className="whitespace-nowrap shrink-0"
      >
        <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
        {busy ? "Synchronisation…" : "Importer FAV-ESP32-01"}
      </PillButton>
      {done && !error ? (
        <span className="text-[11px] font-medium text-normal-text">Synchronisé avec le dossier</span>
      ) : null}
      {error ? <span className="text-[11px] text-critical-text">{error}</span> : null}
    </div>
  );
}
