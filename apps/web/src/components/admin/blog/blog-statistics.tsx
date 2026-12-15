import {
  ClockIcon,
  FileCheck2Icon,
  FilePenLineIcon,
  FileTextIcon,
} from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatCard } from "@/components/admin/admin-stat-card";

interface BlogStatisticsProps {
  stats: {
    total: number;
    draft: number;
    inReview: number;
    published: number;
  } | null;
  loading: boolean;
}

export function BlogStatistics({ stats, loading }: BlogStatisticsProps) {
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
      aria-label="Blog özet istatistikleri"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <AdminStatCard
        label="Toplam Yazı"
        value={stats.total}
        accent="primary"
        icon={<FileTextIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="Taslaklar"
        value={stats.draft}
        accent="purple"
        icon={<FilePenLineIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="İncelemedeki Yazılar"
        value={stats.inReview}
        accent="warning"
        icon={<ClockIcon className="h-4 w-4" />}
      />
      <AdminStatCard
        label="Yayındaki Yazılar"
        value={stats.published}
        accent="success"
        icon={<FileCheck2Icon className="h-4 w-4" />}
      />
    </section>
  );
}
