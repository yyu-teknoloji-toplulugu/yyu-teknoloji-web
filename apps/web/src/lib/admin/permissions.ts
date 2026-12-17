import type { UserRole } from "@/types/admin";

export type AdminPermission =
  | "admin:access"
  | "blog:view"
  | "blog:create"
  | "blog:edit"
  | "blog:publish"
  | "blog:delete"
  | "events:manage"
  | "events:delete"
  | "events:checkin"
  | "announcements:create"
  | "announcements:delete"
  | "applications:view"
  | "applications:review"
  | "members:manage"
  | "audit_logs:view";

const ROLE_PERMISSIONS: Record<UserRole, readonly AdminPermission[]> = {
  SUPER_ADMIN: [
    "admin:access",
    "blog:view",
    "blog:create",
    "blog:edit",
    "blog:publish",
    "blog:delete",
    "events:manage",
    "events:delete",
    "events:checkin",
    "announcements:create",
    "announcements:delete",
    "applications:view",
    "applications:review",
    "members:manage",
    "audit_logs:view",
  ],
  BOARD_MEMBER: [
    "admin:access",
    "blog:view",
    "blog:create",
    "blog:edit",
    "blog:publish",
    "blog:delete",
    "events:manage",
    "events:delete",
    "events:checkin",
    "announcements:create",
    "announcements:delete",
    "applications:view",
    "applications:review",
    "members:manage",
    "audit_logs:view",
  ],
  EDITOR: ["admin:access", "blog:view", "blog:create", "blog:edit"],
  COMMITTEE_LEAD: [
    "admin:access",
    "events:manage",
    "announcements:create",
    "applications:view",
  ],
  MEMBER: [],
};

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Süper Yönetici",
  BOARD_MEMBER: "Yönetim Kurulu",
  EDITOR: "Editör",
  COMMITTEE_LEAD: "Komite Lideri",
  MEMBER: "Topluluk Üyesi",
};

export function hasPermission(
  role: UserRole | null | undefined,
  permission: AdminPermission,
): boolean {
  if (!role) return false;
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return false;
  return permissions.includes(permission);
}

export function canAccessAdminPanel(role: UserRole | null | undefined): boolean {
  return hasPermission(role, "admin:access");
}
