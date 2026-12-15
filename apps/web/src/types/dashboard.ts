import type { AdminBlogPostSummary, AuditLogItem, BlogPostStatus } from "./admin";
import type { ApplicationStatus, ApplicationType } from "./community";
import type { EventSummary } from "./event";

export type DataSourceKind =
  | "REAL_API"
  | "DERIVED_AUTHORIZED_DATA"
  | "DEVELOPMENT_MOCK"
  | "UNAVAILABLE";

export type AnalyticsTimeRange = "7d" | "30d" | "90d" | "12m";

export interface DashboardSectionState<T> {
  data: T | null;
  source: DataSourceKind;
  error: string | null;
  unavailableReason?: string;
}

export interface DashboardStatistics {
  upcomingEventsCount: number | null;
  pendingApplicationsCount: number | null;
  draftOrReviewPostsCount: number | null;
  publishedPostsCount: number | null;
}

export interface ApplicationAnalyticsPoint {
  key: string;
  label: string;
  createdCount: number;
}

export interface ApplicationAnalytics {
  range: AnalyticsTimeRange;
  points: ApplicationAnalyticsPoint[];
  totalsByCurrentStatus: {
    total: number;
    approved: number;
    rejected: number;
    pending: number;
  };
  note: string;
}

export interface ContentDistributionItem {
  status: BlogPostStatus;
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface ContentDistribution {
  total: number;
  items: ContentDistributionItem[];
}

export type UpcomingEventSummary = EventSummary;

export interface RecentApplicationSummary {
  id: string;
  type: ApplicationType;
  status: ApplicationStatus;
  fullName: string;
  department: string;
  grade: string;
  committeeName: string | null;
  createdAt: string;
}

export type RecentArticleSummary = AdminBlogPostSummary;
export type RecentActivitySummary = AuditLogItem;

export interface DashboardDataPayload {
  fetchedAt: number;
  statistics: DashboardSectionState<DashboardStatistics>;
  applicationAnalytics: DashboardSectionState<ApplicationAnalytics>;
  contentDistribution: DashboardSectionState<ContentDistribution>;
  upcomingEvents: DashboardSectionState<UpcomingEventSummary[]>;
  recentApplications: DashboardSectionState<RecentApplicationSummary[]>;
  recentBlogPosts: DashboardSectionState<RecentArticleSummary[]>;
  recentActivity: DashboardSectionState<RecentActivitySummary[]>;
}
