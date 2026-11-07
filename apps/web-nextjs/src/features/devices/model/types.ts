import type { components } from "@dsfav/shared-types";
import type { UserRole } from "@/libs/auth/session";

export type ApiDeviceSummary = components["schemas"]["DeviceSummary"];
export type ApiConfig = components["schemas"]["ConfigVersionResponse"];

export interface DeviceThresholds {
  batteryWarnPct: number;
  batteryBlockPct: number;
  gainTolerancePct: number;
}

export interface SyncFailureView {
  deviceSerial: string;
  sessionsCount: number;
}

export interface ContinuityPointView {
  idPseudo: string;
  deviceSerial: string;
  recordedAt: string | null;
}

export interface CalibrationState {
  error: string | null;
  ok: boolean;
}

export type CalibrationAction = (
  state: CalibrationState,
  formData: FormData,
) => Promise<CalibrationState>;

export interface DevicesViewProps {
  devices: ApiDeviceSummary[];
  role: UserRole | null;
  thresholds: DeviceThresholds | null;
  syncFailures?: SyncFailureView[];
  continuity?: ContinuityPointView[];
  unavailable?: boolean;
  onCalibrate?: CalibrationAction;
}
