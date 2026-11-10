import Link from "next/link";
import { Disclaimer } from "@/components/shared/disclaimer";
import { AiOpinionCard } from "@/features/ai";
import { Card } from "@/components/ui/card";
import { PageTitle } from "@/components/shell/page-title";
import { countConsecutiveAbove, latestValidSession } from "../model/adapters";
import { armSideLabel, fistulaLabel, formatDecimal, formatSignedPercent } from "../model/format";
import type {
  AddNoteAction,
  FollowUpAction,
  PatientDetailView,
  RebaselineAction,
} from "../model/types";
import { DeviationCard } from "./deviation-card";
import { ForearmVisual, type ForearmCallout } from "./forearm-visual";
import { MetricsGrid } from "./metrics-grid";
import { NotesCard, type NoteView } from "./notes-card";
import { RebaselineModal } from "./rebaseline-modal";
import { ReviewStatusPill } from "./review-status-pill";
import { RmsHistoryChart } from "./rms-history-chart";
import { SessionsCard } from "./sessions-card";
import { SynthesisCard } from "./synthesis-card";
import { Spectrogram } from "@/components/charts/spectrogram";

export interface PatientDetailProps {
  patient: PatientDetailView;
  thresholdSigma?: number;
  isNephrologist?: boolean;
  notes?: NoteView[];
  onRecordFollowUp?: FollowUpAction;
  onAddNote?: AddNoteAction;
  onRebaseline?: RebaselineAction;
}

function buildCallouts(patient: PatientDetailView, latest: ReturnType<typeof latestValidSession>): ForearmCallout[] {
  const callouts: ForearmCallout[] = [];
  const baseline = patient.baselineFeatures;

  if (baseline && latest?.peakFreqHz !== null && latest?.peakFreqHz !== undefined) {
    callouts.push({
      label: `Zone anastomotique · ${formatDecimal(baseline.peakFreqHz, 0)} → ${formatDecimal(latest.peakFreqHz, 0)} Hz`,
      tone: "amber",
    });
  }

  if (baseline && baseline.rmsG > 0 && latest?.rmsG !== null && latest?.rmsG !== undefined) {
    callouts.push({
      label: `Énergie RMS · ${formatSignedPercent(((latest.rmsG - baseline.rmsG) / baseline.rmsG) * 100)}`,
      tone: "coral",
    });
  }

  if (latest?.avgPressureKpa !== null && latest?.avgPressureKpa !== undefined) {
    callouts.push({
      label: `Appui moyen · ${formatDecimal(latest.avgPressureKpa, 1)} kPa`,
      tone: "green",
    });
  }

  return callouts;
}

export function PatientDetail({
  patient,
  thresholdSigma,
  isNephrologist = false,
  notes,
  onRecordFollowUp,
  onAddNote,
  onRebaseline,
}: PatientDetailProps) {
  const sessionCount = patient.sessions.length;
  const latest = sessionCount > 0 ? patient.sessions[sessionCount - 1]! : null;
  const exploitable = latestValidSession(patient.sessions);
  const consecutiveAbove =
    thresholdSigma === undefined ? 0 : countConsecutiveAbove(patient.sessions, thresholdSigma);

  const subtitle = `${patient.idPseudo} · ${fistulaLabel(patient.fistulaType)} ${armSideLabel(patient.armSide)} · ${sessionCount} séances`;

  return (
    <div className="space-y-6">
      <PageTitle
        first="Suivi"
        rest="de la FAV"
        subtitle={subtitle}
        actions={
          <>
            {latest ? <ReviewStatusPill status={latest.status} /> : null}
            {isNephrologist && onRebaseline ? (
              <RebaselineModal idPseudo={patient.idPseudo} onRebaseline={onRebaseline} />
            ) : null}
          </>
        }
      />

      {sessionCount === 0 ? (
        <Card className="space-y-2">
          <h2 className="text-lg font-semibold text-text-primary">Aucun historique</h2>
          <p className="text-sm text-text-secondary">
            Réalisez une première mesure pour démarrer la référence de ce patient.
          </p>
          <Link href="/capture" className="text-sm font-medium text-primary underline underline-offset-4">
            Aller à l’acquisition
          </Link>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 items-stretch">
        <ForearmVisual
          fistulaType={patient.fistulaType}
          armSide={patient.armSide}
          callouts={buildCallouts(patient, exploitable)}
          className="xl:col-span-2 h-full"
        />

        <div className="space-y-4 flex flex-col justify-between">
          <DeviationCard
            status={patient.latestStatus}
            deviationScore={latest?.deviationScore ?? null}
            thresholdSigma={thresholdSigma}
            consecutiveAbove={consecutiveAbove}
            baselineLocked={patient.baselineLocked}
            baselineStep={patient.baselineStep}
          />
          <SynthesisCard
            idPseudo={patient.idPseudo}
            baseline={patient.baselineFeatures}
            latest={exploitable}
            canFollowUp={isNephrologist}
            onRecordIntent={onRecordFollowUp}
          />
        </div>
      </div>

      {sessionCount > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
          <RmsHistoryChart
            sessions={patient.sessions}
            baseline={patient.baselineFeatures}
            className="lg:col-span-5 min-w-0"
          />
          <MetricsGrid
            session={exploitable}
            sessions={patient.sessions}
            baseline={patient.baselineFeatures}
            className="lg:col-span-4 min-w-0"
          />
          <SessionsCard sessions={patient.sessions} className="lg:col-span-3 min-w-0" />
        </div>
      ) : null}

      {exploitable ? (
        <Card className="space-y-3">
          <Spectrogram
            matrix={exploitable.stftPreview}
            dominantFreqHz={exploitable.peakFreqHz}
            height={240}
            title="Spectrogramme de la dernière séance valide (temps / fréquence)"
          />
        </Card>
      ) : null}

      {latest ? (
        <AiOpinionCard
          aiOpinion={latest.aiOpinion}
          baselineBuilding={latest.status === "BASELINE_BUILDING"}
          showDisclaimer={false}
        />
      ) : null}

      <NotesCard
        idPseudo={patient.idPseudo}
        canAddNote={isNephrologist}
        initialNotes={notes}
        onAddNote={onAddNote}
      />

      <div className="pt-2">
        <Disclaimer />
      </div>
    </div>
  );
}
