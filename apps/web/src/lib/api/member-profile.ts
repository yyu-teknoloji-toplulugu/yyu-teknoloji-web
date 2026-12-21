import { ApiClientError, apiRequest } from "@/lib/api/client";
import type { UserRole } from "@/types/admin";
import type {
  MemberProfile,
  ProfileFetchResult,
  UpdateMemberProfilePayload,
} from "@/types/profile";

function asNullableString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function sanitizeAvatarUrl(value: unknown): string | null {
  const trimmed = asNullableString(value);
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function normalizeRole(value: unknown): UserRole {
  switch (value) {
    case "SUPER_ADMIN":
    case "BOARD_MEMBER":
    case "EDITOR":
    case "COMMITTEE_LEAD":
    case "MEMBER":
      return value;
    default:
      return "MEMBER";
  }
}

function normalizeMemberProfile(raw: unknown): MemberProfile | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const id = asNullableString(record.id);
  const email = asNullableString(record.email);
  const fullName = asNullableString(record.fullName) ?? asNullableString(record.name);
  if (!id || !email || !fullName) return null;

  const membershipObj =
    record.membership && typeof record.membership === "object"
      ? (record.membership as Record<string, unknown>)
      : null;

  const membershipStatus =
    asNullableString(record.membershipStatus) ??
    asNullableString(membershipObj?.status) ??
    null;

  return {
    id,
    email,
    fullName,
    department: asNullableString(record.department),
    studentNumber: asNullableString(record.studentNumber),
    phone: asNullableString(record.phone),
    avatarUrl: sanitizeAvatarUrl(record.avatarUrl),
    role: normalizeRole(record.role),
    membershipStatus,
    createdAt: asNullableString(record.createdAt),
  };
}

export async function fetchMyProfile(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ProfileFetchResult> {
  try {
    const { data } = await apiRequest<unknown>("/me/profile", {
      method: "GET",
      accessToken,
      signal,
    });
    const profile = normalizeMemberProfile(data);
    if (profile) {
      return { profile, source: "profile", warning: null, error: null };
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    if (error instanceof ApiClientError && error.statusCode === 401) {
      return {
        profile: null,
        source: null,
        warning: null,
        error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
      };
    }
    // 404/405/501 veya geçici profil uç noktası eksikliğinde mevcut /auth/me uç noktasına düş
  }

  try {
    const { data } = await apiRequest<unknown>("/auth/me", {
      method: "GET",
      accessToken,
      signal,
    });
    const profile = normalizeMemberProfile(data);
    if (!profile) {
      return {
        profile: null,
        source: null,
        warning: null,
        error: "Profil bilgileri sunucudan okunamadı.",
      };
    }

    return {
      profile,
      source: "auth-me",
      warning: null,
      error: null,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    const message =
      error instanceof ApiClientError
        ? error.message
        : "Profil bilgileri şu anda yüklenemedi. Lütfen tekrar deneyin.";
    return {
      profile: null,
      source: null,
      warning: null,
      error: message,
    };
  }
}

export async function updateMyProfile(
  accessToken: string,
  payload: UpdateMemberProfilePayload,
): Promise<MemberProfile> {
  const body: Record<string, string | null> = {
    fullName: payload.fullName.trim(),
  };

  if (payload.department !== undefined) {
    body.department = asNullableString(payload.department);
  }
  if (payload.studentNumber !== undefined) {
    body.studentNumber = asNullableString(payload.studentNumber);
  }
  if (payload.phone !== undefined) {
    body.phone = asNullableString(payload.phone);
  }
  if (payload.avatarUrl !== undefined) {
    body.avatarUrl = asNullableString(payload.avatarUrl);
  }

  try {
    const { data } = await apiRequest<unknown>("/me/profile", {
      method: "PATCH",
      accessToken,
      body,
    });
    const updated = normalizeMemberProfile(data);
    if (!updated) {
      throw new ApiClientError(
        "Profil güncellendi ancak güncel kullanıcı verisi doğrulanamadı.",
        502,
      );
    }
    return updated;
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (
        error.statusCode === 404 ||
        error.statusCode === 405 ||
        error.statusCode === 501
      ) {
        throw new ApiClientError(
          "Profil güncelleme servisi (PATCH /me/profile) henüz backend tarafında aktif değil. Servis yayına alındığında değişikliklerinizi kaydedebilirsiniz.",
          error.statusCode,
        );
      }
      throw error;
    }
    throw new ApiClientError(
      "Profil güncellenirken beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.",
      503,
    );
  }
}
