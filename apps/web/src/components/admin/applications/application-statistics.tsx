import {
  CheckCircleIcon,
  ClipboardListIcon,
  ClockIcon,
  CloseIcon,
} from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import type { AdminApplicationStats } from "@/types/application-admin";

interface ApplicationStatisticsProps {
  stats: AdminApplicationStats | null;
  loading: boolean;
}

export function ApplicationStatistics({
  stats,
  loading,
}: ApplicationStatisticsProps) {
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
      aria-label="Başvuru özet istatistikleri"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <AdminStatCard
        label="Toplam Başvuru"
        value={stats.total}
        accent="primary"
        icon={<ClipboardListIcon className="h-4 w-4" />}
      />
      {stats.pending !== null ? (
        <AdminStatCard
          label="Bekleyen Başvurular"
          value={stats.pending}
          accent="warning"
          icon={<ClockIcon className="h-4 w-4" />}
        />
      ) : null}
      {stats.approved !== null ? (
        <AdminStatCard
          label="Onaylanan Başvurular"
          value={stats.approved}
          accent="success"
          icon={<CheckCircleIcon className="h-4 w-4" />}
        />
      ) : null}
      {stats.rejected !== null ? (
        <AdminStatCard
          label="Reddedilen Başvurular"
          value={stats.rejected}
          accent="purple"
          icon={<CloseIcon className="h-4 w-4" />}
        />
      ) : null}
    </section>
  );
}
