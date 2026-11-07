import "server-only";
import { cookies } from "next/headers";
import { fetchJson } from "@/libs/http/fetcher";
import { getApiBaseUrl } from "@/libs/http/backend-proxy";
import { SESSION_COOKIE_NAME, verifySessionToken, type UserRole } from "@/libs/auth/session";
import type { ApiConfig, ApiDeviceSummary } from "../model/types";

async function authHeaders(): Promise<HeadersInit> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getSessionRole(): Promise<UserRole | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token)?.role ?? null;
}

export async function getDevices(): Promise<ApiDeviceSummary[]> {
  const headers = await authHeaders();
  return fetchJson<ApiDeviceSummary[]>(`${getApiBaseUrl()}/devices`, {
    cache: "no-store",
    headers,
  });
}

export async function getActiveClinicalConfig(): Promise<ApiConfig | null> {
  try {
    const headers = await authHeaders();
    return await fetchJson<ApiConfig>(`${getApiBaseUrl()}/config/active`, {
      cache: "no-store",
      headers,
    });
  } catch {
    return null;
  }
}
