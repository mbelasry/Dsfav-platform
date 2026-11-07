import Link from "next/link";
import { Disclaimer } from "@/components/shared/disclaimer";
import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { PillButton } from "@/components/ui/pill-button";
import { ProgressPill } from "@/components/ui/progress-pill";
import {
  batteryStatus,
  formatLastSeen,
  formatPercent,
  formatSignedPercent,
  gainStatus,
  isGainOutOfTolerance,
  toneBarClass,
  toneTextClass,
} from "../model/format";
import type { DevicesViewProps } from "../model/types";
import { CalibrationForm } from "./calibration-form";

const SYNC_RETRY_UNAVAILABLE_REASON = "Disponible quand la synchronisation sera connectée";

export function DevicesView({
  devices,
  role,
  thresholds,
  syncFailures,
  continuity,
  unavailable = false,
  onCalibrate,
}: DevicesViewProps) {
  const isAdmin = role === "ADMIN";
  const lowBatteryCount =
    unavailable || thresholds === null
      ? null
      : devices.filter((device) => device.lastBatteryPct <= thresholds.batteryWarnPct).length;
  const gainOutCount =
    unavailable || thresholds === null
      ? null
      : devices.filter((device) =>
          isGainOutOfTolerance(device.calibrationGain, thresholds.gainTolerancePct),
        ).length;
  const failedSessions =
    syncFailures === undefined
      ? null
      : syncFailures.reduce((total, failure) => total + failure.sessionsCount, 0);

  const flaggedDevice =
    (thresholds === null
      ? undefined
      : devices.find((device) =>
          isGainOutOfTolerance(device.calibrationGain, thresholds.gainTolerancePct),
        )) ?? devices[0];
  const flaggedOutOfTolerance =
    thresholds !== null &&
    flaggedDevice !== undefined &&
    isGainOutOfTolerance(flaggedDevice.calibrationGain, thresholds.gainTolerancePct);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Appareils"
          value={unavailable ? "—" : devices.length}
          caption={unavailable ? "Données indisponibles" : "Unités enregistrées"}
        />
        <MetricCard
          label="Batterie faible"
          value={lowBatteryCount === null ? "—" : lowBatteryCount}
          caption={
            thresholds === null
              ? "Seuils indisponibles"
              : `Seuil ${formatPercent(thresholds.batteryWarnPct)}`
          }
        />
        <MetricCard
          label="Gain hors tolérance"
          value={gainOutCount === null ? "—" : gainOutCount}
          caption={
            thresholds === null
              ? "Seuils indisponibles"
              : `Tolérance ${formatPercent(thresholds.gainTolerancePct)}`
          }
        />
        <MetricCard
          label="Échecs de synchronisation"
          value={failedSessions === null ? "—" : failedSessions}
          caption={
            failedSessions === null
              ? "État de synchronisation indisponible"
              : "Sessions conservées sur l’appareil"
          }
        />
      </div>

      {thresholds === null ? (
        <Card variant="well" className="space-y-1">
          <p className="text-sm font-medium text-text-primary">Configuration indisponible</p>
          <p className="text-xs text-text-secondary">
            Aucune configuration clinique active ne fournit les seuils de batterie et de gain ;
            aucun seuil n’est appliqué.
          </p>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[13px] font-medium tracking-wide text-text-label">Appareils</h2>
            <span className="text-xs text-text-secondary">
              {unavailable ? "Flotte indisponible" : `${devices.length} unité${devices.length > 1 ? "s" : ""}`}
            </span>
          </div>

          {unavailable ? (
            <div className="space-y-2 rounded-[20px] bg-well p-5">
              <p className="text-sm text-text-primary">Flotte indisponible.</p>
              <Link
                href="/devices"
                className="text-sm font-medium text-primary underline underline-offset-4"
              >
                Recharger la flotte
              </Link>
            </div>
          ) : devices.length === 0 ? (
            <div className="space-y-2 rounded-[20px] bg-well p-5">
              <p className="text-sm text-text-primary">Aucun appareil enregistré.</p>
              <p className="text-xs text-text-secondary">
                Un appareil apparaît ici après son premier appairage au serveur de la clinique.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <caption className="sr-only">Flotte d’appareils DSFAV</caption>
                <thead>
                  <tr className="text-xs font-medium uppercase tracking-wide text-text-label">
                    <th scope="col" className="pb-3 pr-4 font-medium">Appareil</th>
                    <th scope="col" className="pb-3 pr-4 font-medium">Dernier contact</th>
                    <th scope="col" className="pb-3 pr-4 font-medium">Batterie</th>
                    <th scope="col" className="pb-3 font-medium">Écart de gain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {devices.map((device) => {
                    const battery =
                      thresholds === null ? null : batteryStatus(device.lastBatteryPct, thresholds);
                    const gain =
                      thresholds === null ? null : gainStatus(device.calibrationGain, thresholds);
                    return (
                      <tr key={device.id} className="align-top">
                        <td className="py-3 pr-4">
                          <p className="font-mono text-sm text-text-primary">
                            {device.serialNumber}
                          </p>
                          <p className="font-mono text-xs text-text-muted">{device.macAddress}</p>
                        </td>
                        <td className="py-3 pr-4 font-tabular text-sm text-text-secondary">
                          {formatLastSeen(device.lastSeenAt) ?? "—"}
                        </td>
                        <td className="py-3 pr-4">
                          {battery === null ? (
                            <>
                              <p className="text-sm font-medium text-text-secondary">
                                {formatPercent(device.lastBatteryPct)}
                              </p>
                              <p className="text-xs text-text-muted">Seuils indisponibles</p>
                            </>
                          ) : (
                            <>
                              <p className={`text-sm font-medium ${toneTextClass(battery.tone)}`}>
                                {`${formatPercent(device.lastBatteryPct)} · ${battery.label}`}
                              </p>
                              <ProgressPill
                                value={device.lastBatteryPct}
                                colorClass={toneBarClass(battery.tone)}
                                className="mt-2 max-w-[160px]"
                              />
                            </>
                          )}
                        </td>
                        <td className="py-3">
                          {gain === null ? (
                            <>
                              <p className="text-sm font-medium text-text-secondary">
                                {formatSignedPercent((device.calibrationGain - 1) * 100)}
                              </p>
                              <p className="text-xs text-text-muted">Seuils indisponibles</p>
                            </>
                          ) : (
                            <p className={`text-sm font-medium ${toneTextClass(gain.tone)}`}>
                              {gain.text}
                            </p>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {flaggedDevice ? (
          <Card variant="dark" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
                {flaggedDevice.serialNumber}
              </span>
              <span className="text-xs text-cyan">
                Batterie {formatPercent(flaggedDevice.lastBatteryPct)}
              </span>
            </div>
            <div>
              <p className="text-lg font-medium text-white">Calibration</p>
              <p
                className={
                  flaggedOutOfTolerance ? "text-sm text-warning" : "text-sm text-text-muted"
                }
              >
                {thresholds === null
                  ? "Seuils de calibration indisponibles"
                  : flaggedOutOfTolerance
                    ? "Calibration requise"
                    : "Calibration dans la tolérance"}
              </p>
            </div>
            {isAdmin && onCalibrate ? (
              <CalibrationForm
                deviceId={flaggedDevice.id}
                serialNumber={flaggedDevice.serialNumber}
                action={onCalibrate}
              />
            ) : (
              <p className="text-sm text-text-muted">Réservé à l’administration</p>
            )}
          </Card>
        ) : null}
      </div>

      <Card className="space-y-3">
        <h2 className="text-[13px] font-medium tracking-wide text-text-label">Synchronisation</h2>
        {syncFailures === undefined ? (
          <p className="text-sm text-text-secondary">
            État de synchronisation indisponible pour le moment.
          </p>
        ) : syncFailures.length === 0 ? (
          <p className="text-sm text-text-secondary">Aucune synchronisation en échec.</p>
        ) : (
          <div className="space-y-3">
            {syncFailures.map((failure) => (
              <div
                key={failure.deviceSerial}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-critical-tint p-4"
              >
                <p className="text-sm text-critical-text">
                  {`Échec de l’envoi de ${failure.sessionsCount} session${
                    failure.sessionsCount > 1 ? "s" : ""
                  } (${failure.deviceSerial}). Elles restent sur l’appareil et ne sont pas perdues.`}
                </p>
                <div className="flex flex-col items-end gap-1">
                  <PillButton type="button" variant="danger" disabled>
                    Réessayer
                  </PillButton>
                  <p className="text-xs text-text-secondary">{SYNC_RETRY_UNAVAILABLE_REASON}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <h2 className="text-[13px] font-medium tracking-wide text-text-label">
          Continuité du patient
        </h2>
        {continuity === undefined ? (
          <p className="text-sm text-text-secondary">
            Continuité inter-appareils indisponible pour le moment.
          </p>
        ) : continuity.length === 0 ? (
          <p className="text-sm text-text-secondary">
            Aucune continuité inter-appareils enregistrée.
          </p>
        ) : (
          <>
            <ol className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {continuity.map((point, index) => (
                <li
                  key={`${point.idPseudo}-${point.deviceSerial}-${index}`}
                  className="flex items-center gap-3"
                >
                  {index > 0 ? (
                    <span aria-hidden="true" className="text-text-muted">
                      →
                    </span>
                  ) : null}
                  <span className="inline-flex flex-wrap items-center gap-2 rounded-full bg-well px-4 py-2 text-sm text-text-primary">
                    <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                    <span className="font-mono">
                      {`${point.idPseudo} · ${point.deviceSerial}`}
                    </span>
                    {point.recordedAt ? (
                      <span className="font-tabular text-xs text-text-secondary">
                        {formatLastSeen(point.recordedAt)}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
            <p className="text-xs text-text-secondary">
              Rapprochement de baseline automatique d’un appareil à l’autre.
            </p>
          </>
        )}
      </Card>

      <div className="pt-2">
        <Disclaimer />
      </div>
    </div>
  );
}
