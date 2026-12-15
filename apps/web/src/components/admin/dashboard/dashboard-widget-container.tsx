import type { ReactNode } from "react";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { cn } from "@/lib/cn";
import type { DataSourceKind } from "@/types/dashboard";

interface DashboardWidgetContainerProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  iconToneClass?: string;
  headerAction?: ReactNode;
  source?: DataSourceKind;
  loading?: boolean;
  error?: string | null;
  unavailableReason?: string;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  className?: string;
  children: ReactNode;
}

export function DashboardWidgetSkeleton({
  rows = 3,
}: {
  rows?: number;
}) {
  return (
    <div className="space-y-3 py-2">
      {Array.from({ length: rows }).map((_, idx) => (
        <AdminSkeleton key={idx} className="h-12 w-full rounded-[10px]" />
      ))}
    </div>
  );
}

export function DashboardWidgetContainer({
  title,
  subtitle,
  icon,
  iconToneClass = "border-[#2878FF]/30 bg-[#2878FF]/10 text-[#438AFF]",
  headerAction,
  source,
  loading = false,
  error = null,
  unavailableReason,
  isEmpty = false,
  emptyTitle = "Kayıt bulunmuyor",
  emptyDescription = "Bu bölüm için henüz veri bulunmuyor.",
  onRetry,
  className,
  children,
}: DashboardWidgetContainerProps) {
  return (
    <section
      className={cn(
        "flex h-full flex-col rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B2B43] pb-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon ? (
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                iconToneClass,
              )}
            >
              {icon}
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 className="truncate text-[16px] font-semibold text-[#F5F9FF]">
              {title}
            </h2>
            {subtitle ? (
              <p className="truncate text-xs text-[#A8B8CD]">{subtitle}</p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {source === "DEVELOPMENT_MOCK" ? (
            <AdminStatusBadge label="Demo Veri" tone="warning" />
          ) : null}
          {headerAction}
        </div>
      </div>

      <div className="mt-4 flex-1">
        {loading ? (
          <DashboardWidgetSkeleton />
        ) : error ? (
          <AdminErrorState message={error} onRetry={onRetry} />
        ) : source === "UNAVAILABLE" || unavailableReason ? (
          <AdminEmptyState
            title="Veri Kullanılamıyor"
            description={unavailableReason ?? "Bu veri şu anda kullanılamıyor."}
          />
        ) : isEmpty ? (
          <AdminEmptyState title={emptyTitle} description={emptyDescription} />
        ) : (
          children
        )}
      </div>
    </section>
  );
}
