"use client";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { hasPermission } from "@/lib/admin/permissions";
import type { UserRole } from "@/types/admin";
import type { AdminApplicationListItem } from "@/types/application-admin";
import type { PaginationMeta } from "@/types/event";
import {
  ApplicationStatusBadge,
  ApplicationTypeBadge,
} from "./application-badges";

function getInitials(fullName: string): string {
  const parts = fullName.split(" ").filter(Boolean);
  if (parts.length === 0) return "ÜY";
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
  }).format(new Date(iso));
}

interface ApplicationDataTableProps {
  items: AdminApplicationListItem[];
  meta: PaginationMeta;
  role: UserRole;
  hasActiveFilters: boolean;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: 10 | 20 | 50) => void;
  onSelectApplication: (application: AdminApplicationListItem) => void;
}

export function ApplicationDataTable({
  items,
  meta,
  role,
  hasActiveFilters,
  loading,
  error,
  onRetry,
  onClearFilters,
  onPageChange,
  onLimitChange,
  onSelectApplication,
}: ApplicationDataTableProps) {
  const canReview = hasPermission(role, "applications:review");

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
            ? "Filtrelere uygun başvuru bulunamadı"
            : "Henüz başvuru bulunmuyor"
        }
        description={
          hasActiveFilters
            ? "Farklı bir arama terimi veya filtre seçimi deneyebilirsiniz."
            : "Üyelik ve komite başvuruları geldikçe burada listelenecektir."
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

  const startRecord = (meta.page - 1) * meta.limit + 1;
  const endRecord = Math.min(meta.total, startRecord + items.length - 1);

  return (
    <div className="space-y-4">
      {/* Masaüstü Tablo */}
      <div className="hidden overflow-hidden rounded-[16px] border border-[#1B2B43] bg-[#0D192B] lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#1B2B43] bg-[#081321] text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
                <th className="px-5 py-3.5">Başvuru Sahibi</th>
                <th className="px-4 py-3.5">Başvuru Türü</th>
                <th className="px-4 py-3.5">Bölüm</th>
                <th className="px-4 py-3.5">Sınıf</th>
                <th className="px-4 py-3.5">Komite</th>
                <th className="px-4 py-3.5">Başvuru Tarihi</th>
                <th className="px-4 py-3.5">Durum</th>
                <th className="px-5 py-3.5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B2B43]/80">
              {items.map((app) => {
                const actionLabel =
                  canReview && app.status === "PENDING"
                    ? "İncele"
                    : "Detayları Gör";
                return (
                  <tr
                    key={app.id}
                    className="transition-colors duration-150 hover:bg-[#112039]/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#1B2B43] bg-[#081321] font-mono text-xs font-semibold text-[#2DD4BF]"
                        >
                          {getInitials(app.fullName)}
                        </span>
                        <span className="max-w-[160px] truncate font-medium text-[#F5F9FF]">
                          {app.fullName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <ApplicationTypeBadge type={app.type} />
                    </td>
                    <td className="max-w-[170px] truncate px-4 py-4 text-xs text-[#A8B8CD]">
                      {app.department}
                    </td>
                    <td className="px-4 py-4 text-xs text-[#A8B8CD]">
                      {app.grade}
                    </td>
                    <td className="max-w-[160px] truncate px-4 py-4 text-xs text-[#A8B8CD]">
                      {app.committee?.name ?? "—"}
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-[#A8B8CD]">
                      {formatIstanbulDate(app.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <ApplicationStatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectApplication(app)}
                        className={
                          canReview && app.status === "PENDING"
                            ? "rounded-lg bg-[#2878FF] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF]"
                            : "rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968]"
                        }
                      >
                        {actionLabel}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobil / Tablet Kartları */}
      <div className="space-y-3 lg:hidden">
        {items.map((app) => {
          const actionLabel =
            canReview && app.status === "PENDING"
              ? "İncele"
              : "Detayları Gör";
          return (
            <article
              key={app.id}
              className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#1B2B43] bg-[#081321] font-mono text-xs font-semibold text-[#2DD4BF]"
                  >
                    {getInitials(app.fullName)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[#F5F9FF]">
                      {app.fullName}
                    </h3>
                    <p className="truncate text-xs text-[#A8B8CD]">
                      {app.department} · {app.grade}
                    </p>
                  </div>
                </div>
                <ApplicationStatusBadge
                  status={app.status}
                  className="shrink-0"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8B8CD]">
                <ApplicationTypeBadge type={app.type} />
                {app.committee ? <span>{app.committee.name}</span> : null}
                <span>·</span>
                <span className="font-mono">
                  {formatIstanbulDate(app.createdAt)}
                </span>
              </div>

              <div className="border-t border-[#1B2B43] pt-3">
                <button
                  type="button"
                  onClick={() => onSelectApplication(app)}
                  className={
                    canReview && app.status === "PENDING"
                      ? "w-full rounded-lg bg-[#2878FF] px-3 py-2 text-xs font-semibold text-white"
                      : "w-full rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-2 text-xs font-medium text-[#F5F9FF]"
                  }
                >
                  {actionLabel}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Sayfalama */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] px-4 py-3 text-xs text-[#A8B8CD]">
        <p>
          {meta.total > 0
            ? `${meta.total} başvurudan ${startRecord}–${endRecord} arası gösteriliyor.`
            : "0 başvuru"}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2">
            <span>Sayfa başına</span>
            <select
              value={meta.limit}
              onChange={(e) =>
                onLimitChange(Number(e.target.value) as 10 | 20 | 50)
              }
              className="rounded-lg border border-[#1B2B43] bg-[#081321] px-2 py-1 text-xs text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </label>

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
    </div>
  );
}
