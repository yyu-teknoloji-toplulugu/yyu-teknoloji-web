"use client";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import {
  CalendarDaysIcon,
  ClipboardListIcon,
  FileTextIcon,
  HistoryIcon,
  MegaphoneIcon,
} from "@/components/admin/admin-icons";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  formatAuditTimestamp,
  getAuditActionPresentation,
} from "@/lib/admin/audit-presenter";
import { ROLE_LABELS } from "@/lib/admin/permissions";
import type {
  AdminAuditLogItem,
  AuditActionCategory,
} from "@/types/audit-admin";
import type { PaginationMeta } from "@/types/event";

function getInitials(fullName: string): string {
  const parts = fullName.split(" ").filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

export function AuditCategoryIcon({
  category,
}: {
  category: AuditActionCategory;
}) {
  switch (category) {
    case "BLOG":
      return <FileTextIcon className="h-4 w-4 text-[#A78BFA]" />;
    case "EVENTS":
      return <CalendarDaysIcon className="h-4 w-4 text-[#438AFF]" />;
    case "ANNOUNCEMENTS":
      return <MegaphoneIcon className="h-4 w-4 text-[#22D3EE]" />;
    case "APPLICATIONS":
      return <ClipboardListIcon className="h-4 w-4 text-[#F59E0B]" />;
    default:
      return <HistoryIcon className="h-4 w-4 text-[#94A3B8]" />;
  }
}

export interface AuditViewProps {
  items: AdminAuditLogItem[];
  meta: PaginationMeta;
  hasActiveFilters: boolean;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClearFilters: () => void;
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: 10 | 20 | 50) => void;
  onSelectLog: (log: AdminAuditLogItem) => void;
}

export function AuditLogTable({
  items,
  meta,
  hasActiveFilters,
  loading,
  error,
  onRetry,
  onClearFilters,
  onPageChange,
  onLimitChange,
  onSelectLog,
}: AuditViewProps) {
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
            ? "Filtrelere uygun denetim kaydı bulunamadı"
            : "Henüz denetim kaydı bulunmuyor"
        }
        description={
          hasActiveFilters
            ? "Farklı bir arama terimi veya modül filtresi deneyebilirsiniz."
            : "Yönetim panelinde işlemler gerçekleştikçe kayıtlar burada listelenecektir."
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
                <th className="px-5 py-3.5">İşlem</th>
                <th className="px-4 py-3.5">İşlemi Gerçekleştiren</th>
                <th className="px-4 py-3.5">Rol</th>
                <th className="px-4 py-3.5">Modül</th>
                <th className="px-4 py-3.5">Tarih ve Saat</th>
                <th className="px-5 py-3.5 text-right">Detay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B2B43]/80">
              {items.map((log) => {
                const presentation = getAuditActionPresentation(
                  log.action,
                  log.metadata,
                );
                const { dateText, timeText } = formatAuditTimestamp(
                  log.createdAt,
                );
                const actorName =
                  log.actor?.fullName ?? "Kullanıcı bilgisi mevcut değil";

                return (
                  <tr
                    key={log.id}
                    className="transition-colors duration-150 hover:bg-[#112039]/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#1B2B43] bg-[#081321]">
                          <AuditCategoryIcon category={presentation.category} />
                        </span>
                        <span className="font-medium text-[#F5F9FF]">
                          {presentation.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#1B2B43] bg-[#081321] font-mono text-[11px] font-semibold text-[#2DD4BF]"
                        >
                          {log.actor ? getInitials(actorName) : "?"}
                        </span>
                        <span
                          className={
                            log.actor
                              ? "max-w-[170px] truncate text-xs text-[#F5F9FF]"
                              : "text-xs italic text-[#A8B8CD]"
                          }
                        >
                          {actorName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {log.actor ? (
                        <AdminStatusBadge
                          label={ROLE_LABELS[log.actor.role] ?? log.actor.role}
                          tone="neutral"
                        />
                      ) : (
                        <span className="text-xs text-[#A8B8CD]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <AdminStatusBadge
                        label={presentation.moduleLabel}
                        tone={
                          presentation.tone === "purple"
                            ? "neutral"
                            : presentation.tone
                        }
                      />
                    </td>
                    <td className="px-4 py-4 text-xs text-[#A8B8CD]">
                      <p className="text-[#F5F9FF]">{dateText}</p>
                      <p className="mt-0.5 font-mono text-[11px]">
                        {timeText}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectLog(log)}
                        className="rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-1.5 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#2878FF]/60"
                      >
                        Detay
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobil Kartlar */}
      <div className="space-y-3 lg:hidden">
        {items.map((log) => {
          const presentation = getAuditActionPresentation(
            log.action,
            log.metadata,
          );
          const { dateText, timeText } = formatAuditTimestamp(log.createdAt);
          const actorName =
            log.actor?.fullName ?? "Kullanıcı bilgisi mevcut değil";

          return (
            <article
              key={log.id}
              className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#1B2B43] bg-[#081321]">
                    <AuditCategoryIcon category={presentation.category} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#F5F9FF]">
                      {presentation.label}
                    </h3>
                    <p className="text-xs text-[#A8B8CD]">
                      {dateText} · {timeText}
                    </p>
                  </div>
                </div>
                <AdminStatusBadge
                  label={presentation.moduleLabel}
                  tone="neutral"
                  className="shrink-0"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8B8CD]">
                <span className={log.actor ? "text-[#F5F9FF]" : "italic"}>
                  {actorName}
                </span>
                {log.actor ? (
                  <AdminStatusBadge
                    label={ROLE_LABELS[log.actor.role] ?? log.actor.role}
                    tone="neutral"
                  />
                ) : null}
              </div>

              <div className="border-t border-[#1B2B43] pt-3">
                <button
                  type="button"
                  onClick={() => onSelectLog(log)}
                  className="w-full rounded-lg border border-[#1B2B43] bg-[#081321] px-3 py-2 text-xs font-medium text-[#F5F9FF]"
                >
                  Detay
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
            ? `${meta.total} kayıttan ${startRecord}–${endRecord} arası gösteriliyor.`
            : "0 kayıt"}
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
