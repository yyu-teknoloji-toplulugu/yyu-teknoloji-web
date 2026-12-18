import Link from "next/link";
import { QrCodeIcon } from "@/components/admin/admin-icons";
import { EventStatusBadge } from "@/components/admin/events/event-status-badge";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { AdminEventListItem } from "@/types/event-admin";

function getCompactDateParts(iso: string): { day: string; month: string } {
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
    .toLocaleUpperCase("tr");
  return { day, month };
}

export function CheckInEventCard({ event }: { event: AdminEventListItem }) {
  const { timeText } = formatIstanbulDateRange(event.startsAt, event.endsAt);
  const { day, month } = getCompactDateParts(event.startsAt);
  const isInactive = event.status === "CANCELLED" || event.status === "COMPLETED";

  return (
    <article className="yyu-qr-event-card flex flex-col justify-between rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 hover:border-[#304968] hover:bg-[#112039]/80">
      <div className="flex items-start gap-4">
        {/* Kompakt Tarih Bloğu */}
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-[#1B2B43] bg-[#081321] text-center">
          <span className="font-mono text-lg font-bold leading-none text-[#F5F9FF]">
            {day}
          </span>
          <span className="mt-1 font-mono text-[10px] font-semibold tracking-wider text-[#2DD4BF]">
            {month}
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <EventStatusBadge status={event.status} />
            <span className="font-mono text-xs text-[#2DD4BF]">
              {event._count.registrations}
              {event.capacity !== null ? ` / ${event.capacity}` : ""} kayıt
            </span>
          </div>

          <h2 className="truncate text-base font-semibold text-[#F5F9FF]">
            {event.title}
          </h2>

          <div className="space-y-1 text-xs text-[#A8B8CD]">
            <p className="truncate">
              {timeText} · {event.location}
            </p>
            <p className="truncate">
              Komite:{" "}
              <span className="text-[#F5F9FF]">
                {event.committee?.name ?? "Genel Topluluk"}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#1B2B43] pt-4">
        <span className="text-[11px] text-[#A8B8CD]">
          {event.status === "CANCELLED"
            ? "İptal edilen etkinlikte check-in kapalı"
            : event.status === "COMPLETED"
              ? "Tamamlanmış etkinlik"
              : "Kapı yoklaması için hazır"}
        </span>

        {event.status === "CANCELLED" ? (
          <span className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-xs font-medium text-[#64748B]">
            Kapalı
          </span>
        ) : (
          <Link
            href={`/admin/events/${event.id}/checkin`}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-[10px] px-4 py-2 text-xs font-semibold transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-[#2878FF] ${
              isInactive
                ? "border border-[#1B2B43] bg-[#081321] text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
                : "bg-[#2878FF] text-white hover:bg-[#438AFF]"
            }`}
          >
            <QrCodeIcon className="h-4 w-4" />
            <span>Check-in Ekranını Aç</span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </article>
  );
}
