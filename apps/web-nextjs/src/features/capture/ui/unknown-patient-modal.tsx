"use client";

import { useEffect, useRef, useState } from "react";
import { PillButton } from "@/components/ui/pill-button";

let lastInteractedElement: HTMLElement | null = null;
if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    (e) => {
      if (e.target instanceof HTMLElement && !e.target.closest('[role="dialog"]')) {
        lastInteractedElement = e.target;
      }
    },
    true,
  );
}

export type ModalFistulaType = "RADIO_CEPHALIC" | "BRACHIO_CEPHALIC" | "BRACHIO_BASILIC";
export type ModalArmSide = "LEFT" | "RIGHT";

export interface UnknownPatientModalProps {
  isOpen: boolean;
  idPseudo: string;
  onConfirm: (details?: { fistulaType: ModalFistulaType; armSide: ModalArmSide }) => void | Promise<void>;
  onCancel: () => void;
}

export function UnknownPatientModal({
  isOpen,
  idPseudo,
  onConfirm,
  onCancel,
}: UnknownPatientModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [fistulaType, setFistulaType] = useState<ModalFistulaType>("BRACHIO_CEPHALIC");
  const [armSide, setArmSide] = useState<ModalArmSide>("LEFT");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const active = document.activeElement as HTMLElement | null;
      previousFocusRef.current =
        active && active !== document.body ? active : lastInteractedElement;
      dialogRef.current?.focus();
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (previousFocusRef.current) {
          previousFocusRef.current.focus();
        }
        onCancel();
      }
    }
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isOpen, onCancel]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.stopPropagation();
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
      onCancel();
      return;
    }

    if (e.key === "Tab") {
      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );

      if (focusableElements.length === 0) {
        e.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement as HTMLElement;

      if (e.shiftKey) {
        if (activeElement === firstElement || activeElement === dialog) {
          e.preventDefault();
          lastElement.focus();
        } else {
          const currentIndex = focusableElements.indexOf(activeElement);
          if (currentIndex > 0) {
            e.preventDefault();
            focusableElements[currentIndex - 1].focus();
          } else {
            e.preventDefault();
            lastElement.focus();
          }
        }
      } else {
        if (activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        } else if (activeElement === dialog) {
          e.preventDefault();
          firstElement.focus();
        } else {
          const currentIndex = focusableElements.indexOf(activeElement);
          if (currentIndex >= 0 && currentIndex < focusableElements.length - 1) {
            e.preventDefault();
            focusableElements[currentIndex + 1].focus();
          } else {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    }
  }

  if (!isOpen) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      aria-labelledby="unknown-patient-title"
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/40 backdrop-blur-sm outline-none"
    >
      <div className="w-full max-w-md bg-surface rounded-[28px] p-6 lg:p-8 shadow-xl space-y-6 text-center animate-in fade-in zoom-in-95 duration-150">
        <div className="w-12 h-12 rounded-full bg-warning-tint text-warning-text mx-auto flex items-center justify-center">
          <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        <div className="space-y-2">
          <h2 id="unknown-patient-title" className="text-xl font-semibold text-text-primary">
            Nouveau patient détecté
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Ce code n’a pas d’historique. Créer un nouvel historique pour{" "}
            <span className="font-mono font-medium text-text-primary">{idPseudo}</span> ?
          </p>
        </div>

        <div className="space-y-3 text-left">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-text-label">Type de fistule</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "RADIO_CEPHALIC", label: "Radio-céphalique" },
                  { id: "BRACHIO_CEPHALIC", label: "Brachio-céphalique" },
                  { id: "BRACHIO_BASILIC", label: "Brachio-basilique" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFistulaType(opt.id)}
                  className={`min-h-9 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    fistulaType === opt.id
                      ? "border-primary bg-primary text-white"
                      : "border-hairline bg-well text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-text-label">Bras</span>
            <div className="flex gap-2">
              {(
                [
                  { id: "LEFT", label: "Bras gauche" },
                  { id: "RIGHT", label: "Bras droit" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setArmSide(opt.id)}
                  className={`min-h-9 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    armSide === opt.id
                      ? "border-primary bg-primary text-white"
                      : "border-hairline bg-well text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <PillButton variant="secondary" size="md" onClick={onCancel} disabled={submitting}>
            Annuler
          </PillButton>
          <PillButton
            variant="primary"
            size="md"
            isLoading={submitting}
            onClick={async () => {
              setSubmitting(true);
              try {
                await onConfirm({ fistulaType, armSide });
              } finally {
                setSubmitting(false);
              }
            }}
          >
            Créer
          </PillButton>
        </div>
      </div>
    </div>
  );
}
