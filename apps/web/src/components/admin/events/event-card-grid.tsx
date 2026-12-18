"use client";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { MapPinIcon } from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { hasPermission } from "@/lib/admin/permissions";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { UserRole } from "@/types/admin";
import type { PaginationMeta } from "@/types/event";
import type { AdminEventListItem } from "@/types/event-admin";
import { EventCapacityIndicator } from "./event-capacity-indicator";
import { EventStatusBadge } from "./event-status-badge";

interface EventCardGridProps {
  items: AdminEventListItem[];
  meta: PaginationMeta;
  role: UserRole;
  hasActiveFilters: boolean;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (nextPage: number) => void;
  onEdit: (event: AdminEventListItem) => void;
  onRequestCancel: (event: AdminEventListItem) => void;
  onRequestDelete: (event: AdminEventListItem) => void;
}

export function EventCardGrid({
  items,
  meta,
  role,
  hasActiveFilters,
  loading,
  error,
  onRetry,
  onClearFilters,
  onPageChange,
  onEdit,
  onRequestCancel,
  onRequestDelete,
}: EventCardGridProps) {
  const canDelete = hasPermission(role, "events:delete");

  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <AdminSkeleton className="h-64 w-full rounded-[16px]" />
        <AdminSkeleton className="h-64 w-full rounded-[16px]" />
        <AdminSkeleton className="h-64 w-full rounded-[16px]" />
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
          hasActiveFilters
            ? "Arama kriterlerine uygun etkinlik bulunamadı"
            : "Henüz etkinlik kaydı bulunmuyor"
        }
        description={
          hasActiveFilters
            ? "Farklı anahtar kelimeler deneyin veya filtreleri temizleyin."
            : "Yeni bir topluluk etkinliği oluşturarak başlayabilirsiniz."
        }
        action={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF]"
            >
              Filtreleri Temizle
            </button>
          ) : null
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((ev) => {
          const { dateText, timeText } = formatIstanbulDateRange(
            ev.startsAt,
            ev.endsAt,
          );
          const day = new Intl.DateTimeFormat("tr-TR", {
            timeZone: "Europe/Istanbul",
            day: "2-digit",
          }).format(new Date(ev.startsAt));
          const month = new Intl.DateTimeFormat("tr-TR", {
            timeZone: "Europe/Istanbul",
            month: "short",
          })
            .format(new Date(ev.startsAt))
            .replace(".", "")
            .toLocaleUpperCase("tr-TR");

          return (
            <article
              key={ev.id}
              className="yyu-admin-card flex flex-col justify-between overflow-hidden rounded-[16px] border border-[#1B2B43] bg-[#0D192B] hover:border-[#304968]"
            >
              {/* Kurumsal Yerleşik Başlık Şeridi */}
              <div className="relative flex items-center justify-between border-b border-[#1B2B43] bg-gradient-to-r from-[#081321] via-[#0B1C34] to-[#081321] px-5 py-4">
                <div className="flex h-11 w-11 flex-col items-center justify-center rounded-[10px] border border-[#2878FF]/40 bg-[#0D192B] text-center">
                  <span className="font-mono text-sm font-bold leading-none text-[#F5F9FF]">
                    {day}
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold text-[#2DD4BF]">
                    {month}
                  </span>
                </div>
                <EventStatusBadge status={ev.status} />
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                <div className="space-y-2">
                  <h3 className="line-clamp-2 text-base font-semibold text-[#F5F9FF]">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-[#A8B8CD]">
                    {dateText} · {timeText}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-[#A8B8CD]">
                    <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]" />
                    <span className="truncate">{ev.location}</span>
                  </p>
                  <p className="text-xs text-[#A8B8CD]">
                    Komite:{" "}
                    <span className="text-[#F5F9FF]">
                      {ev.committee?.name ?? "Genel Topluluk"}
                    </span>
                  </p>
                </div>

                <div className="space-y-3 border-t border-[#1B2B43] pt-3">
                  <EventCapacityIndicator
                    registrations={ev._count.registrations}
                    capacity={ev.capacity}
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(ev)}
                      className="rounded-lg border border-[#1B2B43] bg-[#081321] px-2.5 py-1.5 text-xs font-medium text-[#F5F9FF] hover:border-[#2878FF]/60"
                    >
                      Düzenle
                    </button>
                    {ev.status !== "CANCELLED" ? (
                      <button
                        type="button"
                        onClick={() => onRequestCancel(ev)}
                        className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2.5 py-1.5 text-xs font-medium text-[#FCD34D]"
                      >
                        İptal Et
                      </button>
                    ) : null}
                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => onRequestDelete(ev)}
                        className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-2.5 py-1.5 text-xs font-medium text-[#FCA5A5]"
                      >
                        Sil
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] px-4 py-3 text-xs text-[#A8B8CD]">
        <p>
          Toplam{" "}
          <span className="font-mono font-semibold text-[#F5F9FF]">
            {meta.total}
          </span>{" "}
          etkinlik · Sayfa{" "}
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
