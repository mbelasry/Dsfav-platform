import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/libs/auth/session";
import { proxyToBackend } from "@/libs/http/backend-proxy";

async function forward(req: NextRequest, pathSegments: string[]) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const backendPath =
    pathSegments[0] === "measurements"
      ? `/${pathSegments.join("/")}`
      : `/bench/${pathSegments.join("/")}`;

  const body = req.method === "GET" || req.method === "HEAD" ? undefined : await req.text();
  const res = await proxyToBackend(backendPath, {
    method: req.method,
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body } : {}),
  });

  const text = await res.text();
  return new NextResponse(text, {
    status: res.status,
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "application/json",
    },
  });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  return forward(req, path);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  return forward(req, path);
}
