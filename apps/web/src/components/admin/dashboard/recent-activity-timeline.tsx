"use client";

import { useEffect, useState, type ComponentType, type SVGProps } from "react";
import {
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  FilePenLineIcon,
  HistoryIcon,
  MegaphoneIcon,
} from "@/components/admin/admin-icons";
import type {
  DashboardSectionState,
  RecentActivitySummary,
} from "@/types/dashboard";
import { DashboardWidgetContainer } from "./dashboard-widget-container";

interface ActionConfig {
  label: string;
  resourceLabel: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  toneClass: string;
}

const VERIFIED_ACTION_MAP: Record<string, ActionConfig> = {
  BLOG_POST_CREATE: {
    label: "bir blog yazısı oluşturdu.",
    resourceLabel: "Blog Yazısı",
    icon: FilePenLineIcon,
    toneClass: "border-[#A78BFA]/30 bg-[#A78BFA]/10 text-[#A78BFA]",
  },
  BLOG_POST_PUBLISH: {
    label: "bir blog yazısını yayınladı.",
    resourceLabel: "Blog Yazısı",
    icon: CheckCircleIcon,
    toneClass: "border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E]",
  },
  APPLICATION_REVIEW: {
    label: "bir başvuruyu değerlendirdi.",
    resourceLabel: "Başvuru",
    icon: CheckCircleIcon,
    toneClass: "border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]",
  },
  APPLICATION_APPROVE: {
    label: "bir başvuruyu onayladı.",
    resourceLabel: "Başvuru",
    icon: CheckCircleIcon,
    toneClass: "border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]",
  },
  APPLICATION_REJECT: {
    label: "bir başvuruyu reddetti.",
    resourceLabel: "Başvuru",
    icon: ClockIcon,
    toneClass: "border-[#EF4444]/30 bg-[#EF4444]/10 text-[#FCA5A5]",
  },
  EVENT_CREATE: {
    label: "bir etkinlik oluşturdu.",
    resourceLabel: "Etkinlik",
    icon: CalendarDaysIcon,
    toneClass: "border-[#2878FF]/30 bg-[#2878FF]/10 text-[#438AFF]",
  },
  ANNOUNCEMENT_CREATE: {
    label: "bir duyuru yayınladı.",
    resourceLabel: "Duyuru",
    icon: MegaphoneIcon,
    toneClass: "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]",
  },
};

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

function formatExactIstanbulTime(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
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
    >
      <ol className="space-y-3">
        {logs.map((log) => {
          const config = VERIFIED_ACTION_MAP[log.action] ?? {
            label: log.action,
            resourceLabel: log.entityType,
            icon: HistoryIcon,
            toneClass: "border-[#1B2B43] bg-[#081321] text-[#A8B8CD]",
          };
          const Icon = config.icon;
          const relative = formatRelativeTime(log.createdAt, nowMs);
          const exact = formatExactIstanbulTime(log.createdAt);

          return (
            <li
              key={log.id}
              className="flex flex-col gap-2 rounded-[12px] border border-[#1B2B43] bg-[#081321]/70 p-3.5 transition-colors duration-150 hover:border-[#304968] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${config.toneClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-[#F5F9FF]">
                    <span className="font-semibold">{log.actorName}</span>{" "}
                    <span className="text-[#A8B8CD]">{config.label}</span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#A8B8CD]">
                    <span>
                      Kaynak: {config.resourceLabel} ({log.entityId})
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
                  {exact}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
    </DashboardWidgetContainer>
  );
}
