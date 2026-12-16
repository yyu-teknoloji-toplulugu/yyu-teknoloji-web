import type { UserRole } from "./admin";
import type { PaginationMeta } from "./event";

export type AuditActionCategory =
  | "BLOG"
  | "EVENTS"
  | "ANNOUNCEMENTS"
  | "APPLICATIONS"
  | "OTHER";

export interface AdminAuditActor {
  id: string;
  fullName: string;
  role: UserRole;
}

export interface AdminAuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: unknown;
  createdAt: string;
  actor: AdminAuditActor | null;
}

export interface AdminAuditLogFilters {
  page?: number;
  limit?: 10 | 20 | 50;
}

export interface AdminAuditLogResponse {
  items: AdminAuditLogItem[];
  meta: PaginationMeta;
  isMockData: boolean;
}

export interface SafeAuditMetadataEntry {
  key: string;
  label: string;
  value: string;
}

export interface AuditActionPresentation {
  label: string;
  moduleLabel: string;
  category: AuditActionCategory;
  tone: "primary" | "accent" | "purple" | "warning" | "success" | "danger" | "neutral";
}
