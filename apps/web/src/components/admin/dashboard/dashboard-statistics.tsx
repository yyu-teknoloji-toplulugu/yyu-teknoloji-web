"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarDaysIcon,
  ClipboardListIcon,
  FileCheck2Icon,
  FilePenLineIcon,
} from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { hasPermission } from "@/lib/admin/permissions";
import type { UserRole } from "@/types/admin";
import type {
  DashboardSectionState,
  DashboardStatistics as DashboardStatisticsData,
} from "@/types/dashboard";

function AnimatedStatNumber({ value }: { value: number | null }) {
  const [displayValue, setDisplayValue] = useState<number | null>(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (value === null) {
      setDisplayValue(null);
      return;
    }

    if (hasAnimatedRef.current) {
      setDisplayValue(value);
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || value === 0) {
      hasAnimatedRef.current = true;
      setDisplayValue(value);
      return;
    }

    hasAnimatedRef.current = true;
    const duration = 600;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * value));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [value]);

  return <>{displayValue ?? "—"}</>;
}

interface DashboardStatisticsProps {
  role: UserRole;
  section: DashboardSectionState<DashboardStatisticsData>;
  loading: boolean;
}

export function DashboardStatistics({
  role,
  section,
  loading,
}: DashboardStatisticsProps) {
  const canEvents = hasPermission(role, "events:manage");
  const canApplications = hasPermission(role, "applications:view");
  const canBlog = hasPermission(role, "blog:view");

  const cards = [
    canEvents
      ? {
          id: "events",
          label: "Yaklaşan Etkinlikler",
          value: section.data?.upcomingEventsCount ?? null,
          helperText: "Planlanmış aktif topluluk etkinlikleri",
          accent: "primary" as const,
          icon: <CalendarDaysIcon className="h-4 w-4" />,
        }
      : null,
    canApplications
      ? {
          id: "applications",
          label: "Bekleyen Başvurular",
          value: section.data?.pendingApplicationsCount ?? null,
          helperText: "İnceleme bekleyen üye ve komite başvuruları",
          accent: "warning" as const,
          icon: <ClipboardListIcon className="h-4 w-4" />,
        }
      : null,
    canBlog
      ? {
          id: "drafts",
          label: "Taslak ve İncelemedeki Yazılar",
          value: section.data?.draftOrReviewPostsCount ?? null,
          helperText:
            role === "EDITOR"
              ? "Size ait taslak ve inceleme bekleyen yazılar"
              : "Yayın onayı bekleyen veya taslak içerikler",
          accent: "purple" as const,
          icon: <FilePenLineIcon className="h-4 w-4" />,
        }
      : null,
    canBlog
      ? {
          id: "published",
          label: "Yayındaki Yazılar",
          value: section.data?.publishedPostsCount ?? null,
          helperText:
            role === "EDITOR"
              ? "Size ait yayında olan blog yazıları"
              : "Topluluk blogunda yayında olan içerikler",
          accent: "success" as const,
          icon: <FileCheck2Icon className="h-4 w-4" />,
        }
      : null,
  ].filter((card): card is NonNullable<typeof card> => card !== null);

  if (cards.length === 0) return null;

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <AdminSkeleton
            key={card.id}
            className="h-[132px] w-full rounded-[16px]"
          />
        ))}
      </div>
    );
  }

  return (
    <section
      aria-label="Özet istatistikler"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => (
        <AdminStatCard
          key={card.id}
          label={card.label}
          value={
            card.value !== null ? (
              <AnimatedStatNumber value={card.value} />
            ) : (
              "—"
            )
          }
          helperText={card.helperText}
          accent={card.accent}
          icon={card.icon}
        />
      ))}
    </section>
  );
}
