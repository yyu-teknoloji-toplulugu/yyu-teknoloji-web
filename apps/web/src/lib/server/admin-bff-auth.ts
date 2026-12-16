import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { webEnv } from "@/lib/env";
import type { AuthUser } from "@/types/admin";

export const ADMIN_REFRESH_COOKIE_NAME = "yyu_admin_rt";

const FALLBACK_SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 1 gün
const REFRESH_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 gün

export interface BackendAuthPayload {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface BffSessionResponseData {
  authenticated: boolean;
  expired?: boolean;
  user?: AuthUser;
  accessToken?: string;
  expiresAt?: number;
}

export function getBackendApiBaseUrl(): string {
  return (process.env.API_INTERNAL_URL ?? webEnv.apiUrl).replace(/\/$/, "");
}

export function decodeJwtExpiryMs(accessToken: string): number {
  try {
    const parts = accessToken.split(".");
    if (parts.length !== 3) {
      return Date.now() + FALLBACK_SESSION_TTL_MS;
    }
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(
      Buffer.from(padded, "base64").toString("utf8"),
    ) as { exp?: number };

    if (typeof payload.exp === "number" && Number.isFinite(payload.exp)) {
      return payload.exp * 1000;
    }
  } catch {
    // JWT payload çözümlenemezse varsayılan TTL kullanılır
  }
  return Date.now() + FALLBACK_SESSION_TTL_MS;
}

export function setRefreshTokenCookie(
  response: NextResponse,
  refreshToken: string,
): void {
  response.cookies.set(ADMIN_REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/admin/auth",
    maxAge: REFRESH_COOKIE_MAX_AGE_SEC,
  });
}

export function clearRefreshTokenCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/admin/auth",
    maxAge: 0,
  });
}

export async function readRefreshTokenCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_REFRESH_COOKIE_NAME)?.value ?? null;
}

export function withNoStoreHeaders(response: NextResponse): NextResponse {
  response.headers.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, private",
  );
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  return response;
}

export function verifySameOriginRequest(request: Request): NextResponse | null {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite === "cross-site") {
    return withNoStoreHeaders(
      NextResponse.json(
        { success: false, message: "Güvenilmeyen kaynak isteği reddedildi." },
        { status: 403 },
      ),
    );
  }

  const origin = request.headers.get("origin");
  if (origin) {
    const requestHost =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    try {
      const originHost = new URL(origin).host;
      if (requestHost && originHost !== requestHost) {
        return withNoStoreHeaders(
          NextResponse.json(
            {
              success: false,
              message: "Güvenilmeyen kaynak isteği reddedildi.",
            },
            { status: 403 },
          ),
        );
      }
    } catch {
      return withNoStoreHeaders(
        NextResponse.json(
          { success: false, message: "Geçersiz kaynak başlığı." },
          { status: 403 },
        ),
      );
    }
  }

  return null;
}

export async function forwardBackendAuthRequest<T>(
  path: string,
  options: {
    method: "GET" | "POST";
    body?: unknown;
    accessToken?: string | null;
  },
): Promise<{ ok: boolean; status: number; data: T | null; message?: string }> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  try {
    const response = await fetch(`${getBackendApiBaseUrl()}${path}`, {
      method: options.method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });

    const parsed = (await response.json().catch(() => null)) as
      | { success?: boolean; data?: T; message?: unknown }
      | null;

    if (!response.ok) {
      const msg =
        typeof parsed?.message === "string"
          ? parsed.message
          : Array.isArray(parsed?.message)
            ? parsed.message.filter((m) => typeof m === "string").join(" ")
            : undefined;
      return {
        ok: false,
        status: response.status,
        data: null,
        message: msg,
      };
    }

    const data =
      parsed && typeof parsed === "object" && "data" in parsed
        ? (parsed.data as T)
        : (parsed as T);

    return { ok: true, status: response.status, data };
  } catch {
    return {
      ok: false,
      status: 503,
      data: null,
      message: "Backend sunucusuna ulaşılamadı. API servisinin çalıştığından emin olun.",
    };
  }
}
