import { hasPermission } from "@/lib/admin/permissions";
import { apiRequest } from "@/lib/api/client";
import type { UserRole } from "@/types/admin";
import type { EventStatus, EventSummary, PaginationMeta } from "@/types/event";

export interface AdminCreateEventInput {
  title: string;
  summary: string;
  description: string;
  location: string;
  coverImageUrl?: string;
  startsAt: string;
  endsAt?: string;
  capacity?: number;
  committeeId?: string;
}

export interface AdminUpdateEventInput {
  title?: string;
  summary?: string;
  description?: string;
  location?: string;
  status?: EventStatus;
  capacity?: number;
}

export async function listAdminEvents(options: {
  role: UserRole;
  accessToken?: string | null;
  page?: number;
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}) {
  if (!hasPermission(options.role, "events:manage")) {
    throw new Error("Etkinlikleri görüntüleme yetkiniz bulunmuyor.");
  }

  return apiRequest<EventSummary[], PaginationMeta>("/admin/events", {
    accessToken: options.accessToken,
    query: {
      page: options.page ?? 1,
      limit: options.limit ?? 10,
      search: options.search?.trim() || undefined,
    },
    signal: options.signal,
  });
}

export async function createAdminEvent(options: {
  role: UserRole;
  accessToken?: string | null;
  input: AdminCreateEventInput;
}) {
  if (!hasPermission(options.role, "events:manage")) {
    throw new Error("Etkinlik oluşturma yetkiniz bulunmuyor.");
  }

  return apiRequest<EventSummary>("/admin/events", {
    method: "POST",
    accessToken: options.accessToken,
    body: options.input,
  });
}

export async function updateAdminEvent(options: {
  id: string;
  role: UserRole;
  accessToken?: string | null;
  input: AdminUpdateEventInput;
}) {
  if (!hasPermission(options.role, "events:manage")) {
    throw new Error("Etkinlik güncelleme yetkiniz bulunmuyor.");
  }

  return apiRequest<EventSummary>(`/admin/events/${options.id}`, {
    method: "PATCH",
    accessToken: options.accessToken,
    body: options.input,
  });
}

export async function deleteAdminEvent(options: {
  id: string;
  role: UserRole;
  accessToken?: string | null;
}) {
  if (!hasPermission(options.role, "events:delete")) {
    throw new Error("Etkinlik silme yetkiniz bulunmuyor.");
  }

  return apiRequest<{ deleted: boolean }>(`/admin/events/${options.id}`, {
    method: "DELETE",
    accessToken: options.accessToken,
  });
}
