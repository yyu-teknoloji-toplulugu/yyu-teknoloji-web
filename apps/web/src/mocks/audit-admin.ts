import type { AdminAuditLogItem } from "@/types/audit-admin";

/**
 * Yalnızca geliştirme (development) demo modunda kullanılan sentetik denetim kayıtları.
 * Hassas alan filtreleme testleri için örnek gizli alanlar içerir (arayüzde gizlenir).
 */
export const mockAdminAuditLogsList: AdminAuditLogItem[] = [
  {
    id: "audit-demo-1",
    action: "APPLICATION_REVIEW",
    entityType: "application",
    entityId: "app-demo-2",
    metadata: {
      status: "APPROVED",
      ipHash: "sha256-sensitive-should-hide",
      reviewNote: "Gizli değerlendirme notu gizlenmeli",
    },
    createdAt: "2026-12-16T19:10:00+03:00",
    actor: {
      id: "demo-super-admin",
      fullName: "Barış Someroğlu (Demo)",
      role: "SUPER_ADMIN",
    },
  },
  {
    id: "audit-demo-2",
    action: "ANNOUNCEMENT_CREATE",
    entityType: "announcement",
    entityId: "ann-demo-3",
    metadata: null,
    createdAt: "2026-12-16T16:45:00+03:00",
    actor: {
      id: "demo-board",
      fullName: "Yönetim Kurulu Üyesi (Demo)",
      role: "BOARD_MEMBER",
    },
  },
  {
    id: "audit-demo-3",
    action: "EVENT_CREATE",
    entityType: "event",
    entityId: "evt-demo-1",
    metadata: null,
    createdAt: "2026-12-15T18:20:00+03:00",
    actor: {
      id: "demo-lead",
      fullName: "Komite Lideri (Demo)",
      role: "COMMITTEE_LEAD",
    },
  },
  {
    id: "audit-demo-4",
    action: "BLOG_POST_UPDATE",
    entityType: "blog_post",
    entityId: "post-3",
    metadata: { status: "PUBLISHED" },
    createdAt: "2026-12-15T11:05:00+03:00",
    actor: {
      id: "demo-board",
      fullName: "Yönetim Kurulu Üyesi (Demo)",
      role: "BOARD_MEMBER",
    },
  },
  {
    id: "audit-demo-5",
    action: "APPLICATION_REVIEW",
    entityType: "application",
    entityId: "app-demo-4",
    metadata: { status: "REJECTED" },
    createdAt: "2026-12-14T15:30:00+03:00",
    actor: {
      id: "demo-super-admin",
      fullName: "Barış Someroğlu (Demo)",
      role: "SUPER_ADMIN",
    },
  },
  {
    id: "audit-demo-6",
    action: "EVENT_DELETE",
    entityType: "event",
    entityId: "evt-old-9",
    metadata: { title: "İptal Edilen Deneme Etkinliği", token: "secret-hide" },
    createdAt: "2026-12-13T14:12:00+03:00",
    actor: {
      id: "demo-super-admin",
      fullName: "Barış Someroğlu (Demo)",
      role: "SUPER_ADMIN",
    },
  },
  {
    id: "audit-demo-7",
    action: "BLOG_POST_CREATE",
    entityType: "blog_post",
    entityId: "post-2",
    metadata: { status: "DRAFT" },
    createdAt: "2026-12-12T10:40:00+03:00",
    actor: {
      id: "demo-editor",
      fullName: "Teknik Editör (Demo)",
      role: "EDITOR",
    },
  },
  {
    id: "audit-demo-8",
    action: "BLOG_POST_DELETE",
    entityType: "blog_post",
    entityId: "post-old-1",
    metadata: null,
    createdAt: "2026-12-11T09:15:00+03:00",
    actor: null,
  },
  {
    id: "audit-demo-9",
    action: "EVENT_CHECK_IN",
    entityType: "event_registration",
    entityId: "reg-demo-4",
    metadata: null,
    createdAt: "2026-12-10T17:00:00+03:00",
    actor: {
      id: "demo-lead",
      fullName: "Komite Lideri (Demo)",
      role: "COMMITTEE_LEAD",
    },
  },
  {
    id: "audit-demo-10",
    action: "NOTIFICATION_BROADCAST",
    entityType: "notification_campaigns",
    entityId: "notif-demo-1",
    metadata: null,
    createdAt: "2026-12-09T13:25:00+03:00",
    actor: {
      id: "demo-super-admin",
      fullName: "Barış Someroğlu (Demo)",
      role: "SUPER_ADMIN",
    },
  },
  {
    id: "audit-demo-11",
    action: "CUSTOM_SYSTEM_SYNC",
    entityType: "system",
    entityId: "sync-01",
    metadata: { unknownSecret: "do-not-render" },
    createdAt: "2026-12-08T08:00:00+03:00",
    actor: null,
  },
];
