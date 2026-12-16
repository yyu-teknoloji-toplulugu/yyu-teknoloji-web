import type {
  AuditActionCategory,
  AuditActionPresentation,
  SafeAuditMetadataEntry,
} from "@/types/audit-admin";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Taslak",
  IN_REVIEW: "İncelemede",
  PUBLISHED: "Yayında",
  UPCOMING: "Yaklaşan",
  ONGOING: "Devam Ediyor",
  COMPLETED: "Tamamlandı",
  CANCELLED: "İptal Edildi",
  PENDING: "Beklemede",
  APPROVED: "Onaylandı",
  REJECTED: "Reddedildi",
};

const ENTITY_LABELS: Record<string, string> = {
  blog_post: "Blog Yazısı",
  event: "Etkinlik",
  announcement: "Duyuru",
  application: "Başvuru",
  event_registration: "Etkinlik Katılımı",
  notification_campaigns: "Bildirim Kampanyası",
};

export function getEntityTypeLabel(entityType: string): string {
  return ENTITY_LABELS[entityType] ?? "Sistem Kaynağı";
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function getAuditActionPresentation(
  action: string,
  metadata?: unknown,
): AuditActionPresentation {
  const record = isPlainRecord(metadata) ? metadata : null;
  const metaStatus =
    record && typeof record.status === "string" ? record.status : null;

  switch (action) {
    case "BLOG_POST_CREATE":
      return {
        label: "Blog yazısı oluşturuldu",
        moduleLabel: "Blog Yönetimi",
        category: "BLOG",
        tone: "purple",
      };
    case "BLOG_POST_UPDATE":
      return {
        label:
          metaStatus === "PUBLISHED"
            ? "Blog yazısı yayınlandı"
            : "Blog yazısı güncellendi",
        moduleLabel: "Blog Yönetimi",
        category: "BLOG",
        tone: metaStatus === "PUBLISHED" ? "success" : "purple",
      };
    case "BLOG_POST_PUBLISH":
      return {
        label: "Blog yazısı yayınlandı",
        moduleLabel: "Blog Yönetimi",
        category: "BLOG",
        tone: "success",
      };
    case "BLOG_POST_DELETE":
      return {
        label: "Blog yazısı silindi",
        moduleLabel: "Blog Yönetimi",
        category: "BLOG",
        tone: "danger",
      };
    case "EVENT_CREATE":
      return {
        label: "Etkinlik oluşturuldu",
        moduleLabel: "Etkinlikler",
        category: "EVENTS",
        tone: "primary",
      };
    case "EVENT_UPDATE":
      return {
        label: "Etkinlik güncellendi",
        moduleLabel: "Etkinlikler",
        category: "EVENTS",
        tone: "primary",
      };
    case "EVENT_DELETE":
      return {
        label: "Etkinlik silindi",
        moduleLabel: "Etkinlikler",
        category: "EVENTS",
        tone: "danger",
      };
    case "ANNOUNCEMENT_CREATE":
      return {
        label: "Duyuru yayınlandı",
        moduleLabel: "Duyurular",
        category: "ANNOUNCEMENTS",
        tone: "accent",
      };
    case "ANNOUNCEMENT_DELETE":
      return {
        label: "Duyuru silindi",
        moduleLabel: "Duyurular",
        category: "ANNOUNCEMENTS",
        tone: "danger",
      };
    case "APPLICATION_APPROVE":
      return {
        label: "Başvuru onaylandı",
        moduleLabel: "Başvurular",
        category: "APPLICATIONS",
        tone: "success",
      };
    case "APPLICATION_REJECT":
      return {
        label: "Başvuru reddedildi",
        moduleLabel: "Başvurular",
        category: "APPLICATIONS",
        tone: "danger",
      };
    case "APPLICATION_REVIEW": {
      if (metaStatus === "APPROVED") {
        return {
          label: "Başvuru onaylandı",
          moduleLabel: "Başvurular",
          category: "APPLICATIONS",
          tone: "success",
        };
      }
      if (metaStatus === "REJECTED") {
        return {
          label: "Başvuru reddedildi",
          moduleLabel: "Başvurular",
          category: "APPLICATIONS",
          tone: "danger",
        };
      }
      return {
        label: "Başvuru değerlendirildi",
        moduleLabel: "Başvurular",
        category: "APPLICATIONS",
        tone: "warning",
      };
    }
    case "EVENT_CHECK_IN":
      return {
        label: "Etkinlik katılımı doğrulandı",
        moduleLabel: "Etkinlikler",
        category: "EVENTS",
        tone: "success",
      };
    case "NOTIFICATION_BROADCAST":
      return {
        label: "Toplu bildirim gönderildi",
        moduleLabel: "Diğer",
        category: "OTHER",
        tone: "accent",
      };
    default:
      return {
        label: "Sistem işlemi gerçekleştirildi",
        moduleLabel: "Diğer",
        category: "OTHER",
        tone: "neutral",
      };
  }
}

export function getAuditActionCategory(action: string): AuditActionCategory {
  return getAuditActionPresentation(action).category;
}

/**
 * Yalnızca açıkça izin verilen güvenli metadata alanlarını döndürür.
 * Parola, token, ipHash, e-posta, telefon ve özel notları kesinlikle gizler.
 */
export function getSafeAuditMetadata(
  action: string,
  metadata: unknown,
): SafeAuditMetadataEntry[] {
  if (!isPlainRecord(metadata)) return [];

  const ALLOWED_BY_ACTION: Record<string, string[]> = {
    BLOG_POST_CREATE: ["status"],
    BLOG_POST_UPDATE: ["status"],
    BLOG_POST_PUBLISH: ["status"],
    EVENT_DELETE: ["title"],
    ANNOUNCEMENT_DELETE: ["title"],
    APPLICATION_REVIEW: ["status"],
    APPLICATION_APPROVE: ["status"],
    APPLICATION_REJECT: ["status"],
  };

  const allowedKeys = ALLOWED_BY_ACTION[action] ?? [];
  if (allowedKeys.length === 0) return [];

  const entries: SafeAuditMetadataEntry[] = [];

  for (const key of allowedKeys) {
    const rawVal = metadata[key];
    if (typeof rawVal !== "string" || !rawVal.trim()) continue;

    if (key === "status") {
      entries.push({
        key,
        label: "Durum",
        value: STATUS_LABELS[rawVal] ?? rawVal,
      });
    } else if (key === "title") {
      entries.push({
        key,
        label: "Silinen Kayıt Başlığı",
        value: rawVal.trim().slice(0, 180),
      });
    }
  }

  return entries;
}

export function formatAuditTimestamp(iso: string): {
  dateText: string;
  timeText: string;
  dayKey: string;
} {
  const date = new Date(iso);
  const dateText = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  const timeText = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);

  const dayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  return { dateText, timeText, dayKey };
}
