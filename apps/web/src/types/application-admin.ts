import type { ApplicationStatus, ApplicationType } from "./community";
import type { PaginationMeta } from "./event";

export type ApplicationDecision = "APPROVED" | "REJECTED";

export interface AdminApplicationCommittee {
  id: string;
  name: string;
}

export interface AdminApplicationListItem {
  id: string;
  type: ApplicationType;
  fullName: string;
  email: string | null;
  department: string;
  grade: string;
  motivation: string;
  status: ApplicationStatus;
  reviewNote: string | null;
  createdAt: string;
  committee: AdminApplicationCommittee | null;
}

export interface AdminApplicationReviewInput {
  status: ApplicationDecision;
  reviewNote?: string;
}

export interface AdminApplicationReviewResponse {
  id: string;
  status: ApplicationStatus;
  reviewNote: string | null;
  reviewedAt: string;
}

export interface AdminApplicationFilters {
  page?: number;
  limit?: 10 | 20 | 50;
}

export interface AdminApplicationStats {
  total: number;
  pending: number | null;
  approved: number | null;
  rejected: number | null;
}

export interface AdminApplicationListResult {
  items: AdminApplicationListItem[];
  meta: PaginationMeta;
  stats: AdminApplicationStats;
  isMockData: boolean;
}
