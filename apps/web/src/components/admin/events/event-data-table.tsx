"use client";

import Link from "next/link";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { hasPermission } from "@/lib/admin/permissions";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { UserRole } from "@/types/admin";
import type { PaginationMeta } from "@/types/event";
import type { AdminEventListItem } from "@/types/event-admin";
import { EventCapacityIndicator } from "./event-capacity-indicator";
import { EventStatusBadge } from "./event-status-badge";

interface EventListProps {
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

export function EventDataTable({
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
}: EventListProps) {
  const canDelete = hasPermission(role, "events:delete");
  const canCheckIn = hasPermission(role, "events:checkin");

  if (loading) {
    return (
      <div className="space-y-3 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5">
        <AdminSkeleton className="h-12 w-full rounded-[10px]" />
        <AdminSkeleton className="h-14 w-full rounded-[10px]" />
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
              className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF] hover:border-[#304968]"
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
      {/* Masaüstü Tablo */}
      <div className="hidden overflow-hidden rounded-[16px] border border-[#1B2B43] bg-[#0D192B] lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#1B2B43] bg-[#081321] text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
                <th className="px-5 py-3.5">Etkinlik</th>
                <th className="px-4 py-3.5">Tarih ve Saat</th>
                <th className="px-4 py-3.5">Konum</th>
                <th className="px-4 py-3.5">Komite</th>
                <th className="px-4 py-3.5">Kayıt / Kontenjan</th>
                <th className="px-4 py-3.5">Durum</th>
                <th className="px-5 py-3.5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B2B43]/80">
              {items.map((ev) => {
                const { dateText, timeText } = formatIstanbulDateRange(
                  ev.startsAt,
                  ev.endsAt,
                );
                return (
                  <tr
                    key={ev.id}
                    className="transition-colors duration-150 hover:bg-[#112039]/60"
                  >
                    <td className="max-w-[230px] px-5 py-4">
                      <p className="truncate font-medium text-[#F5F9FF]">
                        {ev.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[#2DD4BF]">
                        /{ev.slug}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#A8B8CD]">
                      <p className="text-[#F5F9FF]">{dateText}</p>
                      <p className="mt-0.5 font-mono text-[11px]">
                        {timeText}
                      </p>
                    </td>
                    <td className="max-w-[180px] truncate px-4 py-4 text-xs text-[#A8B8CD]">
                      {ev.location}
                    </td>
                    <td className="max-w-[160px] truncate px-4 py-4 text-xs text-[#A8B8CD]">
                      {ev.committee?.name ?? "Genel Topluluk"}
                    </td>
                    <td className="px-4 py-4">
                      <EventCapacityIndicator
                        registrations={ev._count.registrations}
                        capacity={ev.capacity}
                      />
                    </td>
                    <td className="px-4 py-4">
                      <EventStatusBadge status={ev.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {canCheckIn && ev.status !== "CANCELLED" ? (
                          <Link
                            href={`/admin/events/${ev.id}/checkin`}
                            className="rounded-lg border border-[#2DD4BF]/40 bg-[#2DD4BF]/10 px-2.5 py-1.5 text-xs font-medium text-[#2DD4BF] transition-colors duration-150 hover:bg-[#2DD4BF]/20"
                          >
                            QR Check-in
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onEdit(ev)}
                          className="rounded-lg border border-[#1B2B43] bg-[#081321] px-2.5 py-1.5 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#2878FF]/60"
                        >
                          Düzenle
                        </button>
                        {ev.status !== "CANCELLED" ? (
                          <button
                            type="button"
                            onClick={() => onRequestCancel(ev)}
                            className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2.5 py-1.5 text-xs font-medium text-[#FCD34D] transition-colors duration-150 hover:bg-[#F59E0B]/20"
                          >
                            İptal Et
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => onRequestDelete(ev)}
                            className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-2.5 py-1.5 text-xs font-medium text-[#FCA5A5] transition-colors duration-150 hover:bg-[#EF4444]/20"
                          >
                            Sil
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobil / Tablet Liste Kartları */}
      <div className="space-y-3 lg:hidden">
        {items.map((ev) => {
          const { dateText, timeText } = formatIstanbulDateRange(
            ev.startsAt,
            ev.endsAt,
          );
          return (
            <article
              key={ev.id}
              className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#F5F9FF]">
                    {ev.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#A8B8CD]">
                    {dateText} · {timeText}
                  </p>
                </div>
                <EventStatusBadge status={ev.status} className="shrink-0" />
              </div>

              <div className="space-y-1 text-xs text-[#A8B8CD]">
                <p>Konum: {ev.location}</p>
                <p>Komite: {ev.committee?.name ?? "Genel Topluluk"}</p>
              </div>

              <EventCapacityIndicator
                registrations={ev._count.registrations}
                capacity={ev.capacity}
              />

              <div className="flex flex-wrap gap-2 border-t border-[#1B2B43] pt-3">
                <button
                  type="button"
                  onClick={() => onEdit(ev)}
                  className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 text-xs font-medium text-[#F5F9FF]"
                >
                  Düzenle
                </button>
                {ev.status !== "CANCELLED" ? (
                  <button
                    type="button"
                    onClick={() => onRequestCancel(ev)}
                    className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-1.5 text-xs font-medium text-[#FCD34D]"
                  >
                    İptal Et
                  </button>
                ) : null}
                {canDelete ? (
                  <button
                    type="button"
                    onClick={() => onRequestDelete(ev)}
                    className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-1.5 text-xs font-medium text-[#FCA5A5]"
                  >
                    Sil
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      {/* Sayfalama */}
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
            className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 font-medium text-[#F5F9FF] hover:border-[#304968] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Önceki
          </button>
          <button
            type="button"
            disabled={meta.page >= meta.totalPages}
            onClick={() => onPageChange(meta.page + 1)}
            className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 font-medium text-[#F5F9FF] hover:border-[#304968] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sonraki
          </button>
        </div>
      </div>
    </div>
  );
}
