import "server-only";
import { cookies } from "next/headers";
import { fetchJson } from "@/libs/http/fetcher";
import { getApiBaseUrl } from "@/libs/http/backend-proxy";
import { SESSION_COOKIE_NAME } from "@/libs/auth/session";
import type { ApiQueueItem } from "../model/types";
import type { ExternalFavRecordingsResponse } from "@/features/capture/model/types";

export async function getQueue(): Promise<ApiQueueItem[]> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;

  return fetchJson<ApiQueueItem[]>(`${getApiBaseUrl()}/queue`, {
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function getExternalFavSummary(): Promise<{
  connected: boolean;
  recordingsCount: number;
  latestAt: string | null;
} | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    const res = await fetchJson<ExternalFavRecordingsResponse>(
      `${getApiBaseUrl()}/measurements/external-recordings?deviceCode=FAV-ESP32-01&limit=5`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
    );
    return {
      connected: res.connected,
      recordingsCount: res.recordings.length,
      latestAt: res.recordings[0]?.recorded_at ?? null,
    };
  } catch {
    return null;
  }
}
