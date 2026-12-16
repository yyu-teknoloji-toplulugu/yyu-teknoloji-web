import { clearDemoAnnouncementsStore } from "@/lib/api/admin-announcements";
import { clearDemoApplicationsStore } from "@/lib/api/admin-applications";
import { clearDemoEventsStore } from "@/lib/api/admin-events";
import { clearDemoBlogStore } from "@/lib/api/blog-admin";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { mockDemoUsers } from "@/mocks/admin";
import type { AuthSession, AuthUser, LoginPayload, UserRole } from "@/types/admin";

const DEMO_ROLE_STORAGE_KEY = "yyu-admin-demo-role-v1";
const DEMO_SESSION_TTL_MS = 1000 * 60 * 60 * 2; // 2 saat

export const IS_DEMO_AUTH_ENABLED = process.env.NODE_ENV !== "production";

interface BffAuthSuccessData {
  user: AuthUser;
  accessToken: string;
  expiresAt: number;
}

interface BffSessionData {
  authenticated: boolean;
  expired?: boolean;
  user?: AuthUser;
  accessToken?: string;
  expiresAt?: number;
}

let inFlightRefreshPromise: Promise<AuthSession | null> | null = null;

async function callBffAuth<T>(
  path: string,
  options: {
    method: "GET" | "POST";
    body?: unknown;
    accessToken?: string | null;
  },
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method,
      headers,
      credentials: "same-origin",
      cache: "no-store",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      "Oturum sunucusuna ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.",
      503,
    );
  }

  const parsed = (await response.json().catch(() => null)) as
    | { success?: boolean; data?: T; message?: string }
    | null;

  if (!response.ok) {
    throw new ApiClientError(
      parsed?.message ?? "Oturum işlemi sırasında bir hata oluştu.",
      response.status,
    );
  }

  return (parsed?.data ?? parsed) as T;
}

export async function loginAdmin(payload: LoginPayload): Promise<AuthSession> {
  const data = await callBffAuth<BffAuthSuccessData>("/api/admin/auth/login", {
    method: "POST",
    body: {
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    },
  });

  if (!data?.user?.id || !data?.user?.role || !data?.accessToken) {
    throw new Error("Sunucudan geçerli oturum bilgisi alınamadı.");
  }

  return {
    user: data.user,
    isDemo: false,
    expiresAt: data.expiresAt || Date.now() + DEMO_SESSION_TTL_MS,
    accessToken: data.accessToken,
  };
}

export async function restoreRealSession(): Promise<{
  session: AuthSession | null;
  expired: boolean;
}> {
  try {
    const data = await callBffAuth<BffSessionData>("/api/admin/auth/session", {
      method: "GET",
    });

    if (!data?.authenticated || !data.user || !data.accessToken) {
      return {
        session: null,
        expired: Boolean(data?.expired),
      };
    }

    return {
      session: {
        user: data.user,
        isDemo: false,
        expiresAt: data.expiresAt || Date.now() + DEMO_SESSION_TTL_MS,
        accessToken: data.accessToken,
      },
      expired: false,
    };
  } catch {
    return { session: null, expired: false };
  }
}

export async function refreshAdminSession(): Promise<AuthSession | null> {
  if (inFlightRefreshPromise) {
    return inFlightRefreshPromise;
  }

  inFlightRefreshPromise = (async () => {
    try {
      const data = await callBffAuth<BffAuthSuccessData>(
        "/api/admin/auth/refresh",
        { method: "POST" },
      );

      if (!data?.user?.id || !data?.accessToken) {
        return null;
      }

      return {
        user: data.user,
        isDemo: false,
        expiresAt: data.expiresAt || Date.now() + DEMO_SESSION_TTL_MS,
        accessToken: data.accessToken,
      };
    } catch {
      return null;
    } finally {
      inFlightRefreshPromise = null;
    }
  })();

  return inFlightRefreshPromise;
}

export async function fetchCurrentAdminUser(
  accessToken: string,
): Promise<AuthUser> {
  const { data } = await apiRequest<AuthUser>("/auth/me", {
    method: "GET",
    accessToken,
  });
  return data;
}

export function loginDemoRole(role: UserRole): AuthSession {
  if (!IS_DEMO_AUTH_ENABLED) {
    throw new Error("Demo oturumu production ortamında devre dışıdır.");
  }

  const user = mockDemoUsers[role];
  const expiresAt = Date.now() + DEMO_SESSION_TTL_MS;

  try {
    window.sessionStorage.setItem(
      DEMO_ROLE_STORAGE_KEY,
      JSON.stringify({ role, expiresAt }),
    );
  } catch {
    // sessionStorage kullanılamazsa yalnızca bellek içi oturum tutulur
  }

  return {
    user,
    isDemo: true,
    expiresAt,
  };
}

export function restoreDemoSession(): {
  session: AuthSession | null;
  expired: boolean;
} {
  if (!IS_DEMO_AUTH_ENABLED) {
    return { session: null, expired: false };
  }

  try {
    const raw = window.sessionStorage.getItem(DEMO_ROLE_STORAGE_KEY);
    if (!raw) return { session: null, expired: false };

    const parsed = JSON.parse(raw) as { role?: UserRole; expiresAt?: number };
    if (!parsed.role || !mockDemoUsers[parsed.role]) {
      window.sessionStorage.removeItem(DEMO_ROLE_STORAGE_KEY);
      return { session: null, expired: false };
    }

    if (!parsed.expiresAt || Date.now() > parsed.expiresAt) {
      window.sessionStorage.removeItem(DEMO_ROLE_STORAGE_KEY);
      return { session: null, expired: true };
    }

    return {
      session: {
        user: mockDemoUsers[parsed.role],
        isDemo: true,
        expiresAt: parsed.expiresAt,
      },
      expired: false,
    };
  } catch {
    return { session: null, expired: false };
  }
}

export async function logoutAdmin(
  isDemo: boolean,
  accessToken?: string,
): Promise<void> {
  if (IS_DEMO_AUTH_ENABLED) {
    try {
      window.sessionStorage.removeItem(DEMO_ROLE_STORAGE_KEY);
    } catch {
      // sessizce geç
    }
    clearDemoBlogStore();
    clearDemoEventsStore();
    clearDemoAnnouncementsStore();
    clearDemoApplicationsStore();
  }

  if (!isDemo) {
    await callBffAuth("/api/admin/auth/logout", {
      method: "POST",
      accessToken,
    }).catch(() => {});
  }
}
