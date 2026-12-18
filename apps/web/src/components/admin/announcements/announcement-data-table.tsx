"use client";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { MegaphoneIcon } from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { hasPermission } from "@/lib/admin/permissions";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/types/admin";
import type { AdminAnnouncementListItem } from "@/types/announcement-admin";
import type { PaginationMeta } from "@/types/event";
import { AnnouncementPinnedBadge } from "./announcement-pinned-badge";

function getInitials(fullName: string): string {
  const parts = fullName.split(" ").filter(Boolean);
  if (parts.length === 0) return "YY";
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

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

export interface AnnouncementListViewProps {
  items: AdminAnnouncementListItem[];
  meta: PaginationMeta;
  role: UserRole;
  hasActiveSearch: boolean;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClearSearch: () => void;
  onPageChange: (nextPage: number) => void;
  onRequestDelete: (announcement: AdminAnnouncementListItem) => void;
}

export function AnnouncementDataTable({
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
      <div className="space-y-3 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5">
        <AdminSkeleton className="h-12 w-full rounded-[10px]" />
        <AdminSkeleton className="h-14 w-full rounded-[10px]" />
        <AdminSkeleton className="h-14 w-full rounded-[10px]" />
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
              className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF] hover:border-[#304968]"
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
      {/* Masaüstü Tablo */}
      <div className="hidden overflow-hidden rounded-[16px] border border-[#1B2B43] bg-[#0D192B] md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#1B2B43] bg-[#081321] text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
                <th className="px-5 py-3.5">Duyuru Başlığı</th>
                <th className="px-4 py-3.5">Yayınlayan</th>
                <th className="px-4 py-3.5">Yayın Tarihi</th>
                <th className="px-4 py-3.5">Sabitleme Durumu</th>
                {canDelete ? (
                  <th className="px-5 py-3.5 text-right">İşlemler</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B2B43]/80">
              {items.map((item) => (
                <tr
                  key={item.id}
                  className={cn(
                    "transition-colors duration-150 hover:bg-[#112039]/60",
                    item.isPinned && "bg-[#F59E0B]/[0.03]",
                  )}
                >
                  <td className="max-w-sm px-5 py-4">
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                          item.isPinned
                            ? "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D]"
                            : "border-[#1B2B43] bg-[#081321] text-[#2DD4BF]",
                        )}
                      >
                        <MegaphoneIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#F5F9FF]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-[#2DD4BF]">
                          /{item.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#1B2B43] bg-[#081321] font-mono text-[11px] font-semibold text-[#2DD4BF]"
                      >
                        {getInitials(item.author.fullName)}
                      </span>
                      <span className="max-w-[160px] truncate text-xs text-[#F5F9FF]">
                        {item.author.fullName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-[#A8B8CD]">
                    {formatIstanbulDate(item.publishedAt)}
                  </td>
                  <td className="px-4 py-4">
                    <AnnouncementPinnedBadge isPinned={item.isPinned} />
                  </td>
                  {canDelete ? (
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onRequestDelete(item)}
                        className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 text-xs font-medium text-[#FCA5A5] transition-colors duration-150 hover:bg-[#EF4444]/20"
                      >
                        Sil
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobil Kartlar */}
      <div className="space-y-3 md:hidden">
        {items.map((item) => (
          <article
            key={item.id}
            className={cn(
              "space-y-3 rounded-[14px] border bg-[#0D192B] p-4",
              item.isPinned ? "border-[#F59E0B]/40" : "border-[#1B2B43]",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#F5F9FF]">
                  {item.title}
                </h3>
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#2DD4BF]">
                  /{item.slug}
                </p>
              </div>
              <AnnouncementPinnedBadge
                isPinned={item.isPinned}
                className="shrink-0"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A8B8CD]">
              <span>{item.author.fullName}</span>
              <span>·</span>
              <span className="font-mono">
                {formatIstanbulDate(item.publishedAt)}
              </span>
            </div>

            {canDelete ? (
              <div className="border-t border-[#1B2B43] pt-3">
                <button
                  type="button"
                  onClick={() => onRequestDelete(item)}
                  className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 text-xs font-medium text-[#FCA5A5]"
                >
                  Sil
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </div>

      {/* Sayfalama */}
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
