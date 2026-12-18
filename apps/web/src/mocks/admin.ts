import type {
  AdminApplicationItem,
  AdminBlogPostSummary,
  AuditLogItem,
  AuthUser,
  UserRole,
} from "@/types/admin";

/**
 * Yalnızca geliştirme (development) ortamında kullanılan deterministik örnek veriler.
 * Gerçek parola veya token içermez; production ortamında yüklenmez.
 */
export const mockDemoUsers: Record<UserRole, AuthUser> = {
  SUPER_ADMIN: {
    id: "demo-super-admin",
    email: "admin.demo@yyu.edu.tr",
    fullName: "Barış Someroğlu (Demo)",
    role: "SUPER_ADMIN",
  },
  BOARD_MEMBER: {
    id: "demo-board",
    email: "yonetim.demo@yyu.edu.tr",
    fullName: "Yönetim Kurulu Üyesi (Demo)",
    role: "BOARD_MEMBER",
  },
  EDITOR: {
    id: "demo-editor",
    email: "editor.demo@yyu.edu.tr",
    fullName: "Teknik Editör (Demo)",
    role: "EDITOR",
  },
  COMMITTEE_LEAD: {
    id: "demo-lead",
    email: "komite.demo@yyu.edu.tr",
    fullName: "Komite Lideri (Demo)",
    role: "COMMITTEE_LEAD",
  },
  MEMBER: {
    id: "demo-member",
    email: "uye.demo@yyu.edu.tr",
    fullName: "Topluluk Üyesi (Demo)",
    role: "MEMBER",
  },
};

export const mockAdminBlogPosts: AdminBlogPostSummary[] = [
  {
    id: "post-1",
    title: "Next.js 15 App Router ile SEO Dostu Mimari",
    slug: "nextjs-15-app-router-seo-mimarisi",
    status: "IN_REVIEW",
    readingTimeMinutes: 6,
    publishedAt: null,
    updatedAt: "2026-12-14T16:30:00+03:00",
    author: { id: "demo-editor", fullName: "Teknik Editör (Demo)" },
    category: { id: "cat-web", name: "Web Geliştirme" },
  },
  {
    id: "post-2",
    title: "TypeScript Strict Mode ile Güvenli Form Doğrulama",
    slug: "typescript-strict-mode-form-dogrulama",
    status: "DRAFT",
    readingTimeMinutes: 4,
    publishedAt: null,
    updatedAt: "2026-12-13T11:20:00+03:00",
    author: { id: "demo-editor", fullName: "Teknik Editör (Demo)" },
    category: { id: "cat-ts", name: "TypeScript" },
  },
  {
    id: "post-3",
    title: "Açık Kaynak Topluluklarında Pull Request Kültürü",
    slug: "acik-kaynak-pull-request-kulturu",
    status: "PUBLISHED",
    readingTimeMinutes: 5,
    publishedAt: "2026-12-10T09:00:00+03:00",
    updatedAt: "2026-12-10T09:00:00+03:00",
    author: { id: "demo-board", fullName: "Yönetim Kurulu Üyesi (Demo)" },
    category: { id: "cat-oss", name: "Açık Kaynak" },
  },
];

export const mockAdminApplications: AdminApplicationItem[] = [
  {
    id: "app-1",
    type: "COMMITTEE",
    status: "PENDING",
    fullName: "Zeynep Demir",
    email: "zeynep.demo@yyu.edu.tr",
    department: "Bilgisayar Mühendisliği",
    grade: "1. Sınıf",
    committeeName: "Yazılım Geliştirme Komitesi",
    createdAt: "2026-12-14T10:15:00+03:00",
  },
  {
    id: "app-2",
    type: "MEMBERSHIP",
    status: "APPROVED",
    fullName: "Emre Kaya",
    email: "emre.demo@yyu.edu.tr",
    department: "Bilgisayar Programcılığı",
    grade: "1. Sınıf",
    committeeName: null,
    createdAt: "2026-12-12T14:40:00+03:00",
  },
];

export const mockAuditLogs: AuditLogItem[] = [
  {
    id: "log-1",
    action: "BLOG_POST_PUBLISH",
    entityType: "blog_post",
    entityId: "post-3",
    actorName: "Barış Someroğlu (Demo)",
    createdAt: "2026-12-10T09:00:00+03:00",
  },
  {
    id: "log-2",
    action: "APPLICATION_APPROVE",
    entityType: "application",
    entityId: "app-2",
    actorName: "Yönetim Kurulu Üyesi (Demo)",
    createdAt: "2026-12-12T16:10:00+03:00",
  },
];
