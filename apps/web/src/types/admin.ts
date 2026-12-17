import type { ApplicationStatus, ApplicationType } from "./community";

export type UserRole =
  | "SUPER_ADMIN"
  | "BOARD_MEMBER"
  | "EDITOR"
  | "COMMITTEE_LEAD"
  | "MEMBER";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  membershipStatus?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthSession {
  user: AuthUser;
  isDemo: boolean;
  expiresAt: number;
  accessToken?: string;
  refreshToken?: string;
}

export type BlogPostStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED";
export type BlogContentType = "BLOG" | "TECHNICAL_ARTICLE" | "NEWS";

export interface AdminBlogPostSummary {
  id: string;
  title: string;
  slug: string;
  status: BlogPostStatus;
  readingTimeMinutes: number;
  publishedAt: string | null;
  updatedAt: string;
  author: {
    id: string;
    fullName: string;
  };
  category: {
    id: string;
    name: string;
  } | null;
}

export interface AdminApplicationItem {
  id: string;
  type: ApplicationType;
  status: ApplicationStatus;
  fullName: string;
  email: string;
  department: string;
  grade: string;
  committeeName: string | null;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorName: string;
  createdAt: string;
}

export interface AdminDashboardSummary {
  upcomingEventsCount: number | null;
  pendingApplicationsCount: number | null;
  draftOrReviewPostsCount: number | null;
  publishedPostsCount: number | null;
  recentPosts: AdminBlogPostSummary[];
  recentApplications: AdminApplicationItem[];
  recentAuditLogs: AuditLogItem[];
  isMockData: boolean;
}
