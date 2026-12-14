export type EventStatus = "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";

export interface EventCommittee {
  id: string;
  name: string;
  slug: string;
}

export interface EventSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  location: string;
  coverImageUrl: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number | null;
  status: EventStatus;
  committee: EventCommittee | null;
  _count: {
    registrations: number;
  };
}

export interface EventDetail extends EventSummary {
  description: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
}
