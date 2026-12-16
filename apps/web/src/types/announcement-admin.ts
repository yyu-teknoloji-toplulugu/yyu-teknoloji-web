import type { PaginationMeta } from "./event";

export interface AdminAnnouncementListItem {
  id: string;
  title: string;
  slug: string;
  isPinned: boolean;
  publishedAt: string;
  author: {
    id: string;
    fullName: string;
  };
}

export interface AdminAnnouncementCreateInput {
  title: string;
  content: string;
  isPinned?: boolean;
}

export interface AdminAnnouncementCreateResponse {
  id: string;
  title: string;
  slug: string;
  isPinned: boolean;
  publishedAt: string;
}

export interface AdminAnnouncementDeleteResponse {
  deleted: boolean;
}

export interface AdminAnnouncementFilters {
  page?: number;
  limit?: number;
  search?: string;
}

export interface AdminAnnouncementStats {
  total: number;
  pinned: number | null;
}

export interface AdminAnnouncementListResult {
  items: AdminAnnouncementListItem[];
  meta: PaginationMeta;
  stats: AdminAnnouncementStats;
  isMockData: boolean;
}
