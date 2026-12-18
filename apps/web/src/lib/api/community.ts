import { ApiClientError, apiRequest } from "@/lib/api/client";
import { webEnv } from "@/lib/env";
import type {
  AnnouncementItem,
  ApplicationResult,
  CommitteeItem,
  CreateApplicationPayload,
  SponsorItem,
} from "@/types/community";

function getBaseApiUrl(): string {
  return (process.env.API_INTERNAL_URL ?? webEnv.apiUrl).replace(/\/$/, "");
}

async function fetchPublicList<T>(path: string): Promise<T[]> {
  try {
    const response = await fetch(`${getBaseApiUrl()}${path}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      return [];
    }

    const parsed = (await response.json().catch(() => null)) as
      | { success?: boolean; data?: T[] }
      | null;

    if (parsed && typeof parsed === "object" && Array.isArray(parsed.data)) {
      return parsed.data;
    }

    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function getCommittees(): Promise<CommitteeItem[]> {
  return fetchPublicList<CommitteeItem>("/committees");
}

export async function getAnnouncements(
  search?: string,
): Promise<AnnouncementItem[]> {
  const params = new URLSearchParams();
  if (search?.trim()) {
    params.set("search", search.trim());
  }
  params.set("limit", "50");

  const qs = params.toString();
  const items = await fetchPublicList<AnnouncementItem>(
    `/announcements${qs ? `?${qs}` : ""}`,
  );

  return [...items].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });
}

export async function getSponsors(): Promise<SponsorItem[]> {
  return fetchPublicList<SponsorItem>("/sponsors");
}

export async function submitApplication(
  payload: CreateApplicationPayload,
): Promise<ApplicationResult> {
  if (payload.type === "COMMITTEE" && !payload.committeeId) {
    throw new Error("Komite başvuruları için komite seçimi zorunludur.");
  }

  try {
    const { data } = await apiRequest<ApplicationResult>("/applications", {
      method: "POST",
      body: payload,
    });

    if (!data?.id) {
      throw new Error("Başvurunuz gönderilemedi. Lütfen tekrar deneyin.");
    }

    return data;
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.statusCode >= 500) {
        throw new Error("Başvurunuz gönderilemedi. Lütfen tekrar deneyin.");
      }
      throw error;
    }
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Başvurunuz gönderilemedi. Lütfen tekrar deneyin.");
  }
}
