import {
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  ClipboardListIcon,
} from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import type { AdminEventStats } from "@/types/event-admin";

interface EventStatisticsProps {
  stats: AdminEventStats | null;
  loading: boolean;
}

export function EventStatistics({ stats, loading }: EventStatisticsProps) {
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

  if (!stats) return null;

  return (
    <section
      aria-label="Etkinlik özet istatistikleri"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <AdminStatCard
        label="Toplam Etkinlik"
        value={stats.total}
        accent="primary"
        icon={<CalendarDaysIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="Yaklaşan Etkinlikler"
        value={stats.upcoming}
        accent="accent"
        icon={<ClockIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="Devam Eden Etkinlikler"
        value={stats.ongoing}
        accent="success"
        icon={<CheckCircleIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="Toplam Kayıt"
        value={stats.totalRegistrations}
        accent="warning"
        icon={<ClipboardListIcon className="h-4 w-4" />}
      />
    </section>
  );
}
