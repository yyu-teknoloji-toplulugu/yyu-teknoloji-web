import type { EventStatus, PaginationMeta } from "./event";

export interface AdminEventListItem {
  id: string;
  title: string;
  slug: string;
  location: string;
  startsAt: string;
  endsAt: string | null;
  capacity: number | null;
  status: EventStatus;
  committee: {
    id: string;
    name: string;
  } | null;
  _count: {
    registrations: number;
  };
}

export interface AdminEventCreateResponse {
  id: string;
  title: string;
  slug: string;
  startsAt: string;
  status: EventStatus;
}

export interface AdminEventUpdateResponse {
  id: string;
  title: string;
  slug: string;
  status: EventStatus;
  updatedAt: string;
}

export interface AdminEventDeleteResponse {
  deleted: boolean;
}

export interface AdminEventCreateInput {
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

export interface AdminEventUpdateInput {
  title?: string;
  summary?: string;
  description?: string;
  location?: string;
  status?: EventStatus;
  capacity?: number;
}

export interface AdminEventFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: EventStatus | "ALL";
}

export interface AdminEventStats {
  total: number;
  upcoming: number;
  ongoing: number;
  totalRegistrations: number | null;
}

export interface AdminEventListResult {
  items: AdminEventListItem[];
  meta: PaginationMeta;
  stats: AdminEventStats | null;
  isMockData: boolean;
  clientFilteredNotice: boolean;
}
