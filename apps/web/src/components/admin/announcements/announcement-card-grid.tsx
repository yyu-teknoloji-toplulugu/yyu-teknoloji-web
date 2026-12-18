"use client";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { MegaphoneIcon } from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { hasPermission } from "@/lib/admin/permissions";
import { cn } from "@/lib/cn";
import type { AnnouncementListViewProps } from "./announcement-data-table";
import { AnnouncementPinnedBadge } from "./announcement-pinned-badge";

function formatIstanbulDate(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function AnnouncementCardGrid({
  items,
  meta,
  role,
  hasActiveSearch,
  loading,
  error,
  onRetry,
  onClearSearch,
  onPageChange,
  onRequestDelete,
}: AnnouncementListViewProps) {
  const canDelete = hasPermission(role, "announcements:delete");

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AdminSkeleton className="h-44 w-full rounded-[16px]" />
        <AdminSkeleton className="h-44 w-full rounded-[16px]" />
        <AdminSkeleton className="h-44 w-full rounded-[16px]" />
      </div>
    );
  }

  if (error) {
    return <AdminErrorState message={error} onRetry={onRetry} />;
  }

  if (items.length === 0) {
    return (
      <AdminEmptyState
        title={
          hasActiveSearch
            ? "Aramayla eşleşen duyuru bulunamadı"
            : "Henüz duyuru bulunmuyor"
        }
        description={
          hasActiveSearch
            ? "Farklı bir anahtar kelime deneyin veya aramayı temizleyin."
            : "İlk topluluk duyurusunu yayınlayarak üyeleri bilgilendirebilirsiniz."
        }
        action={
          hasActiveSearch ? (
            <button
              type="button"
              onClick={onClearSearch}
              className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF]"
            >
              Aramayı Temizle
            </button>
          ) : null
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className={cn(
              "yyu-admin-card flex flex-col justify-between rounded-[16px] border bg-[#0D192B] p-5",
              item.isPinned
                ? "border-[#F59E0B]/40 hover:border-[#F59E0B]/60"
                : "border-[#1B2B43] hover:border-[#304968]",
            )}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                    item.isPinned
                      ? "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D]"
                      : "border-[#1B2B43] bg-[#081321] text-[#2DD4BF]",
                  )}
                >
                  <MegaphoneIcon className="h-4 w-4" />
                </span>
                <AnnouncementPinnedBadge isPinned={item.isPinned} />
              </div>

              <div>
                <h3 className="line-clamp-2 text-base font-semibold text-[#F5F9FF]">
                  {item.title}
                </h3>
                <p className="mt-1 truncate font-mono text-[11px] text-[#2DD4BF]">
                  /{item.slug}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#1B2B43] pt-3">
              <div className="min-w-0 text-xs text-[#A8B8CD]">
                <p className="truncate font-medium text-[#F5F9FF]">
                  {item.author.fullName}
                </p>
                <p className="font-mono text-[11px]">
                  {formatIstanbulDate(item.publishedAt)}
                </p>
              </div>

              {canDelete ? (
                <button
                  type="button"
                  onClick={() => onRequestDelete(item)}
                  className="shrink-0 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 text-xs font-medium text-[#FCA5A5] hover:bg-[#EF4444]/20"
                >
                  Sil
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] px-4 py-3 text-xs text-[#A8B8CD]">
        <p>
          Toplam{" "}
          <span className="font-mono font-semibold text-[#F5F9FF]">
            {meta.total}
          </span>{" "}
          duyuru · Sayfa{" "}
          <span className="font-mono font-semibold text-[#F5F9FF]">
            {meta.page}
          </span>{" "}
          /{" "}
          <span className="font-mono font-semibold text-[#F5F9FF]">
            {meta.totalPages}
          </span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={meta.page <= 1}
            onClick={() => onPageChange(meta.page - 1)}
            className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 font-medium text-[#F5F9FF] disabled:opacity-40"
          >
            Önceki
          </button>
          <button
            type="button"
            disabled={meta.page >= meta.totalPages}
            onClick={() => onPageChange(meta.page + 1)}
            className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 font-medium text-[#F5F9FF] disabled:opacity-40"
          >
            Sonraki
          </button>
        </div>
      </div>
    </div>
  );
}
