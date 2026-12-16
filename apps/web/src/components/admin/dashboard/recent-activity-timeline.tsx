"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HistoryIcon } from "@/components/admin/admin-icons";
import {
  formatAuditTimestamp,
  getAuditActionPresentation,
  getEntityTypeLabel,
} from "@/lib/admin/audit-presenter";
import type {
  DashboardSectionState,
  RecentActivitySummary,
} from "@/types/dashboard";
import { DashboardWidgetContainer } from "./dashboard-widget-container";

function formatRelativeTime(iso: string, nowMs: number | null): string {
  if (!nowMs) return "";
  const diffSeconds = Math.max(
    0,
    Math.floor((nowMs - new Date(iso).getTime()) / 1000),
  );
  if (diffSeconds < 60) return "Az önce";
  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `${minutes} dakika önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  return `${days} gün önce`;
}

interface RecentActivityTimelineProps {
  section: DashboardSectionState<RecentActivitySummary[]>;
  loading: boolean;
  onRetry: () => void;
}

export function RecentActivityTimeline({
  section,
  loading,
  onRetry,
}: RecentActivityTimelineProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
  }, [section.data]);

  const logs = section.data ?? [];
  const isEmpty = !loading && !section.error && logs.length === 0;

  return (
    <DashboardWidgetContainer
      title="Son Yönetici Hareketleri"
      subtitle="Salt okunur denetim zaman akışı (en yeniden eskiye)"
      icon={<HistoryIcon className="h-4 w-4" />}
      iconToneClass="border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]"
      source={section.source}
      loading={loading}
      error={section.error}
      unavailableReason={section.unavailableReason}
      isEmpty={isEmpty}
      emptyTitle="Yönetici hareketi bulunmuyor"
      emptyDescription="Henüz görüntülenecek denetim kaydı oluşturulmamış."
      onRetry={onRetry}
      headerAction={
        <Link
          href="/admin/audit-logs"
          className="text-xs font-medium text-[#2DD4BF] transition-colors duration-150 hover:text-[#22D3EE]"
        >
          Tüm Kayıtları Gör →
        </Link>
      }
    >
      <ol className="space-y-3">
        {logs.map((log) => {
          const presentation = getAuditActionPresentation(log.action);
          const resourceLabel = getEntityTypeLabel(log.entityType);
          const relative = formatRelativeTime(log.createdAt, nowMs);
          const { dateText, timeText } = formatAuditTimestamp(log.createdAt);

          return (
            <li
              key={log.id}
              className="flex flex-col gap-2 rounded-[12px] border border-[#1B2B43] bg-[#081321]/70 p-3.5 transition-colors duration-150 hover:border-[#304968] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]">
                  <HistoryIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-[#F5F9FF]">
                    <span className="font-semibold">{log.actorName}</span>{" "}
                    <span className="text-[#A8B8CD]">
                      · {presentation.label}
                    </span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#A8B8CD]">
                    <span>
                      Kaynak: {resourceLabel} ({log.entityId})
                    </span>
                    <span className="rounded border border-[#1B2B43] bg-[#0D192B] px-1.5 py-0.5 font-mono text-[10px] text-[#2DD4BF]">
                      {log.action}
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-left sm:text-right">
                {relative ? (
                  <p className="text-xs font-medium text-[#F5F9FF]">
                    {relative}
                  </p>
                ) : null}
                <time
                  dateTime={log.createdAt}
                  className="font-mono text-[11px] text-[#A8B8CD]"
                >
                  {dateText} {timeText}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
    </DashboardWidgetContainer>
  );
}
