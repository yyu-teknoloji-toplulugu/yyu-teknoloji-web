import {
  CalendarDaysIcon,
  ClipboardListIcon,
  ClockIcon,
  HistoryIcon,
} from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { formatAuditTimestamp } from "@/lib/admin/audit-presenter";
import type { AdminAuditLogItem } from "@/types/audit-admin";

interface AuditLogSummaryProps {
  items: AdminAuditLogItem[];
  totalRecords: number;
  loading: boolean;
}

export function AuditLogSummary({
  items,
  totalRecords,
  loading,
}: AuditLogSummaryProps) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSkeleton className="h-[118px] w-full rounded-[16px]" />
        <AdminSkeleton className="h-[118px] w-full rounded-[16px]" />
        <AdminSkeleton className="h-[118px] w-full rounded-[16px]" />
        <AdminSkeleton className="h-[118px] w-full rounded-[16px]" />
      </div>
    );
  }

  const latestItem = items[0] ?? null;
  const latestFormatted = latestItem
    ? formatAuditTimestamp(latestItem.createdAt)
    : null;

  const uniqueActorsOnPage = new Set(
    items.map((item) => item.actor?.id).filter(Boolean),
  ).size;
  const uniqueActionsOnPage = new Set(items.map((item) => item.action)).size;

  return (
    <section
      aria-label="Denetim kayıtları özeti"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <AdminStatCard
        label="Toplam İşlem Kaydı"
        value={totalRecords}
        helperText="Sistemdeki tüm denetim kayıtları"
        accent="primary"
        icon={<HistoryIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="Son İşlem Zamanı"
        value={latestFormatted ? latestFormatted.timeText : "—"}
        helperText={
          latestFormatted ? latestFormatted.dateText : "Kayıt bulunmuyor"
        }
        accent="accent"
        icon={<ClockIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="Sayfadaki Yönetici Sayısı"
        value={uniqueActorsOnPage}
        helperText="Yalnızca mevcut sayfa özeti"
        accent="warning"
        icon={<ClipboardListIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="Sayfadaki İşlem Türleri"
        value={uniqueActionsOnPage}
        helperText="Yalnızca mevcut sayfa özeti"
        accent="purple"
        icon={<CalendarDaysIcon className="h-4 w-4" />}
      />
    </section>
  );
}
