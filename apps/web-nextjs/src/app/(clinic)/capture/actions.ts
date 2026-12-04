"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { SESSION_COOKIE_NAME } from "@/libs/auth/session";
import { getApiBaseUrl } from "@/libs/http/backend-proxy";
import { fetchJson } from "@/libs/http/fetcher";
import type {
  ApiMeasurementResult,
  ExternalFavRecordingsResponse,
} from "@/features/capture/model/types";

async function authHeaders(): Promise<Record<string, string>> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function createPatientAction(input: {
  idPseudo: string;
  fistulaType: "RADIO_CEPHALIC" | "BRACHIO_CEPHALIC" | "BRACHIO_BASILIC";
  armSide: "LEFT" | "RIGHT";
}): Promise<{ idPseudo: string; fistulaType: string; armSide: string }> {
  const headers = await authHeaders();
  const result = await fetchJson<{ idPseudo: string; fistulaType: string; armSide: string }>(
    `${getApiBaseUrl()}/patients`,
    {
      method: "POST",
      cache: "no-store",
      headers,
      body: JSON.stringify(input),
    },
  );
  revalidatePath("/capture");
  revalidatePath("/patients");
  return result;
}

export async function listExternalFavRecordingsAction(
  deviceCode = "FAV-ESP32-01",
  limit = 20,
): Promise<ExternalFavRecordingsResponse> {
  const headers = await authHeaders();
  const params = new URLSearchParams({
    deviceCode,
    limit: String(limit),
  });
  return fetchJson<ExternalFavRecordingsResponse>(
    `${getApiBaseUrl()}/measurements/external-recordings?${params.toString()}`,
    { cache: "no-store", headers },
  );
}

export async function importExternalFavRecordingAction(input: {
  idPseudo: string;
  recordingId?: number;
  deviceCode?: string;
}): Promise<ApiMeasurementResult> {
  const headers = await authHeaders();
  const result = await fetchJson<ApiMeasurementResult>(
    `${getApiBaseUrl()}/measurements/import-external`,
    {
      method: "POST",
      cache: "no-store",
      headers,
      body: JSON.stringify({
        idPseudo: input.idPseudo,
        ...(typeof input.recordingId === "number" ? { recordingId: input.recordingId } : {}),
        ...(input.deviceCode ? { deviceCode: input.deviceCode } : {}),
      }),
    },
  );
  revalidatePath("/capture");
  revalidatePath("/dashboard");
  revalidatePath("/patients");
  revalidatePath(`/patients/${input.idPseudo}`);
  return result;
}

export async function importTxtMeasurementAction(input: {
  idPseudo: string;
  txtContent: string;
  fsHz?: number;
}): Promise<ApiMeasurementResult> {
  const headers = await authHeaders();
  const result = await fetchJson<ApiMeasurementResult>(
    `${getApiBaseUrl()}/measurements/import-txt`,
    {
      method: "POST",
      cache: "no-store",
      headers,
      body: JSON.stringify({
        idPseudo: input.idPseudo,
        txtContent: input.txtContent,
        ...(typeof input.fsHz === "number" && input.fsHz > 0 ? { fsHz: input.fsHz } : {}),
      }),
    },
  );
  revalidatePath("/capture");
  revalidatePath("/dashboard");
  revalidatePath("/patients");
  revalidatePath(`/patients/${input.idPseudo}`);
  return result;
}
