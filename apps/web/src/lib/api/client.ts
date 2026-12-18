import { webEnv } from "@/lib/env";

export class ApiClientError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  accessToken?: string | null;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface ApiEnvelopeResult<T, M = unknown> {
  data: T;
  meta?: M;
}

function normalizeHttpErrorMessage(
  status: number,
  backendMessage: unknown,
): string {
  const safeBackend =
    typeof backendMessage === "string" && backendMessage.trim().length > 0
      ? backendMessage.trim()
      : Array.isArray(backendMessage) && backendMessage.length > 0
        ? backendMessage.filter((m) => typeof m === "string").join(" ")
        : null;

  switch (status) {
    case 400:
      return safeBackend ?? "Geçersiz istek. Lütfen girdiğiniz bilgileri kontrol edin.";
    case 401:
      return safeBackend ?? "Oturum süreniz doldu veya kimlik doğrulaması gerekiyor.";
    case 403:
      return safeBackend ?? "Bu işlem için yetkiniz bulunmuyor.";
    case 404:
      return safeBackend ?? "İstenen kayıt bulunamadı.";
    case 409:
      return safeBackend ?? "Bu kayıtla çakışan bir değer zaten mevcut.";
    case 422:
      return safeBackend ?? "Doğrulama hatası. Lütfen alanları kontrol edin.";
    case 429:
      return "Çok fazla istek gönderildi. Lütfen kısa bir süre bekleyip tekrar deneyin.";
    case 503:
      return "Sunucu şu anda hizmet veremiyor. Lütfen daha sonra tekrar deneyin.";
    default:
      if (status >= 500) {
        return "Sunucu tarafında beklenmeyen bir hata oluştu.";
      }
      return safeBackend ?? "İstek işlenirken bir hata oluştu.";
  }
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const base = `${webEnv.apiUrl.replace(/\/$/, "")}${normalizedPath}`;
  if (!query) return base;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export async function apiRequest<T, M = unknown>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiEnvelopeResult<T, M>> {
  const {
    method = "GET",
    body,
    accessToken,
    query,
    signal,
    timeoutMs = 15000,
  } = options;

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId =
    typeof window !== "undefined"
      ? window.setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const headers: Record<string, string> = {};
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const response = await fetch(buildUrl(path, query), {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const parsed = await response.json().catch(() => null);

    if (!response.ok) {
      const message = normalizeHttpErrorMessage(
        response.status,
        parsed?.message,
      );
      throw new ApiClientError(message, response.status);
    }

    if (
      parsed !== null &&
      typeof parsed === "object" &&
      "success" in parsed &&
      "data" in parsed
    ) {
      return {
        data: parsed.data as T,
        meta: parsed.meta as M | undefined,
      };
    }

    return { data: parsed as T };
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      if (timedOut) {
        throw new ApiClientError(
          "Sunucu yanıt süresi aşıldı. Bağlantınızı kontrol edip tekrar deneyin.",
          504,
        );
      }
      throw error;
    }
    throw new ApiClientError(
      "Backend sunucusuna ulaşılamadı. API servisinin çalıştığından emin olun.",
      503,
    );
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onExternalAbort);
  }
}
