"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { AdminSkeleton } from "@/components/admin/admin-skeleton";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  formatAuditTimestamp,
  getAuditActionPresentation,
} from "@/lib/admin/audit-presenter";
import type { AdminAuditLogItem } from "@/types/audit-admin";
import { AuditCategoryIcon, type AuditViewProps } from "./audit-log-table";

function formatRelativeTime(iso: string, nowMs: number | null): string {
  if (!nowMs) return "";
  const diffSec = Math.max(
    0,
    Math.floor((nowMs - new Date(iso).getTime()) / 1000),
  );
  if (diffSec < 60) return "Az önce";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} dakika önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  return `${days} gün önce`;
}

export function AuditLogTimeline({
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
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [todayKey, setTodayKey] = useState<string | null>(null);
  const [yesterdayKey, setYesterdayKey] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    setNowMs(now.getTime());
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Istanbul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    setTodayKey(fmt.format(now));
    setYesterdayKey(fmt.format(new Date(now.getTime() - 86400000)));
  }, [items]);

  const groups = useMemo(() => {
    const map = new Map<string, { title: string; entries: AdminAuditLogItem[] }>();
    for (const item of items) {
      const { dateText, dayKey } = formatAuditTimestamp(item.createdAt);
      const groupTitle =
        dayKey === todayKey
          ? "Bugün"
          : dayKey === yesterdayKey
            ? "Dün"
            : dateText;

      const existing = map.get(dayKey);
      if (existing) {
        existing.entries.push(item);
      } else {
        map.set(dayKey, { title: groupTitle, entries: [item] });
      }
    }
    return Array.from(map.entries());
  }, [items, todayKey, yesterdayKey]);

  if (loading) {
    return (
      <div className="space-y-3 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5">
        <AdminSkeleton className="h-16 w-full rounded-[12px]" />
        <AdminSkeleton className="h-16 w-full rounded-[12px]" />
        <AdminSkeleton className="h-16 w-full rounded-[12px]" />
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
              className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2 text-xs font-medium text-[#F5F9FF]"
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
    <div className="space-y-5">
      <div className="space-y-6 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 sm:p-6">
        {groups.map(([dayKey, group]) => (
          <div key={dayKey} className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
              {group.title}
            </h3>

            <ol className="relative space-y-3 border-l border-[#1B2B43] pl-5">
              {group.entries.map((log) => {
                const presentation = getAuditActionPresentation(
                  log.action,
                  log.metadata,
                );
                const { timeText } = formatAuditTimestamp(log.createdAt);
                const relative = formatRelativeTime(log.createdAt, nowMs);
                const actorName =
                  log.actor?.fullName ?? "Kullanıcı bilgisi mevcut değil";

                return (
                  <li
                    key={log.id}
                    className="relative flex flex-col gap-3 rounded-[12px] border border-[#1B2B43] bg-[#081321]/75 p-4 transition-colors duration-150 hover:border-[#304968] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[29px] top-5 flex h-4 w-4 items-center justify-center rounded-full border border-[#1B2B43] bg-[#0D192B]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF]" />
                    </span>

                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#1B2B43] bg-[#0D192B]">
                        <AuditCategoryIcon category={presentation.category} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-[#F5F9FF]">
                            {presentation.label}
                          </p>
                          <AdminStatusBadge
                            label={presentation.moduleLabel}
                            tone="neutral"
                          />
                        </div>
                        <p className="mt-1 text-xs text-[#A8B8CD]">
                          <span
                            className={
                              log.actor
                                ? "font-medium text-[#F5F9FF]"
                                : "italic"
                            }
                          >
                            {actorName}
                          </span>
                          {relative ? ` · ${relative}` : ""} ·{" "}
                          <span className="font-mono">{timeText}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectLog(log)}
                      className="shrink-0 self-start rounded-lg border border-[#1B2B43] bg-[#0D192B] px-3 py-1.5 text-xs font-medium text-[#F5F9FF] hover:border-[#2878FF]/60 sm:self-center"
                    >
                      Detay
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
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
              className="rounded-lg border border-[#1B2B43] bg-[#081321] px-2 py-1 text-xs text-[#F5F9FF]"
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
