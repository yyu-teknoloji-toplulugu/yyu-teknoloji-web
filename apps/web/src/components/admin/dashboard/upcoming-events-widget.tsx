import Link from "next/link";
import { CalendarDaysIcon, MapPinIcon } from "@/components/admin/admin-icons";
import {
  AdminStatusBadge,
  type AdminBadgeTone,
} from "@/components/admin/admin-status-badge";
import type { EventStatus } from "@/types/event";
import type {
  DashboardSectionState,
  UpcomingEventSummary,
} from "@/types/dashboard";
import { DashboardWidgetContainer } from "./dashboard-widget-container";

const EVENT_STATUS_MAP: Record<
  EventStatus,
  { label: string; tone: AdminBadgeTone }
> = {
  UPCOMING: { label: "Yaklaşan", tone: "primary" },
  ONGOING: { label: "Devam Ediyor", tone: "success" },
  COMPLETED: { label: "Tamamlandı", tone: "neutral" },
  CANCELLED: { label: "İptal", tone: "danger" },
};

function formatEventDateParts(iso: string) {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
  }).format(date);
  const month = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    month: "short",
  })
    .format(date)
    .replace(".", "")
    .toLocaleUpperCase("tr-TR");
  const time = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return { day, month, time };
}

interface UpcomingEventsWidgetProps {
  section: DashboardSectionState<UpcomingEventSummary[]>;
  loading: boolean;
  onRetry: () => void;
}

export function UpcomingEventsWidget({
  section,
  loading,
  onRetry,
}: UpcomingEventsWidgetProps) {
  const events = section.data ?? [];
  const isEmpty = !loading && !section.error && events.length === 0;

  return (
    <DashboardWidgetContainer
      title="Yaklaşan Etkinlikler"
      subtitle="Başlangıç tarihine göre sıralı en yakın 5 etkinlik"
      icon={<CalendarDaysIcon className="h-4 w-4" />}
      iconToneClass="border-[#2878FF]/30 bg-[#2878FF]/10 text-[#438AFF]"
      source={section.source}
      loading={loading}
      error={section.error}
      unavailableReason={section.unavailableReason}
      isEmpty={isEmpty}
      emptyTitle="Yaklaşan etkinlik bulunmuyor"
      emptyDescription="Şu anda planlanmış yaklaşan etkinlik kaydı yok."
      onRetry={onRetry}
      headerAction={
        <Link
          href="/admin/events"
          className="text-xs font-medium text-[#2DD4BF] transition-colors duration-150 hover:text-[#22D3EE]"
        >
          Tümünü Yönet →
        </Link>
      }
    >
      <ul className="divide-y divide-[#1B2B43]/80">
        {events.map((event) => {
          const { day, month, time } = formatEventDateParts(event.startsAt);
          const statusInfo = EVENT_STATUS_MAP[event.status];

          return (
            <li
              key={event.id}
              className="-mx-2 flex items-start justify-between gap-3 rounded-[10px] px-2 py-3 transition-colors duration-150 hover:bg-[#112039]/70"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-[10px] border border-[#1B2B43] bg-[#081321] text-center"
                >
                  <span className="font-mono text-sm font-bold leading-none text-[#F5F9FF]">
                    {day}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold tracking-wider text-[#2DD4BF]">
                    {month}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F5F9FF]">
                    {event.title}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#A8B8CD]">
                    <span className="font-mono text-[#F5F9FF]/90">{time}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPinIcon className="h-3 w-3 shrink-0 text-[#2DD4BF]" />
                      <span className="truncate">{event.location}</span>
                    </span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#A8B8CD]">
                    {event.committee ? (
                      <span>{event.committee.name}</span>
                    ) : null}
                    {typeof event._count?.registrations === "number" ? (
                      <span className="font-mono text-[#2DD4BF]">
                        {event._count.registrations} kayıt
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <AdminStatusBadge
                label={statusInfo.label}
                tone={statusInfo.tone}
                className="shrink-0"
              />
            </li>
          );
        })}
      </ul>
    </DashboardWidgetContainer>
  );
}
