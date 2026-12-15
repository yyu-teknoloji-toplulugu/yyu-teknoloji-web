import { hasPermission } from "@/lib/admin/permissions";
import { apiRequest } from "@/lib/api/client";
import type { UserRole } from "@/types/admin";
import type { AnnouncementItem } from "@/types/community";
import type { PaginationMeta } from "@/types/event";

export interface AdminCreateAnnouncementInput {
  title: string;
  content: string;
  isPinned?: boolean;
}

export async function listAdminAnnouncements(options: {
  role: UserRole;
  accessToken?: string | null;
  page?: number;
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}) {
  if (!hasPermission(options.role, "announcements:create")) {
    throw new Error("Duyuruları görüntüleme yetkiniz bulunmuyor.");
  }

  return apiRequest<AnnouncementItem[], PaginationMeta>(
    "/admin/announcements",
    {
      accessToken: options.accessToken,
      query: {
        page: options.page ?? 1,
        limit: options.limit ?? 10,
        search: options.search?.trim() || undefined,
      },
      signal: options.signal,
    },
  );
}

export async function createAdminAnnouncement(options: {
  role: UserRole;
  accessToken?: string | null;
  input: AdminCreateAnnouncementInput;
}) {
  if (!hasPermission(options.role, "announcements:create")) {
    throw new Error("Duyuru oluşturma yetkiniz bulunmuyor.");
  }

  return apiRequest<AnnouncementItem>("/admin/announcements", {
    method: "POST",
    accessToken: options.accessToken,
    body: options.input,
  });
}

export async function deleteAdminAnnouncement(options: {
  id: string;
  role: UserRole;
  accessToken?: string | null;
}) {
  if (!hasPermission(options.role, "announcements:delete")) {
    throw new Error("Duyuru silme yetkiniz bulunmuyor.");
  }

  return apiRequest<{ deleted: boolean }>(
    `/admin/announcements/${options.id}`,
    {
      method: "DELETE",
      accessToken: options.accessToken,
    },
  );
}
