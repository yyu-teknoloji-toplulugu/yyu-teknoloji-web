import { EventStatusBadge } from "@/components/admin/events/event-status-badge";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { AdminEventListItem } from "@/types/event-admin";

export interface GlobalAttendanceSummary {
  eventId: string;
  activeRegistrations: number;
  attendedCount: number;
  remainingCount: number;
  cancelledCount: number;
  attendanceRate: number;
  updatedAt: string;
}

interface ScannerEventInfoProps {
  event: AdminEventListItem;
  globalSummary?: GlobalAttendanceSummary | null;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  lastRefreshedAt?: string | null;
  refreshError?: string | null;
}

function formatRefreshTime(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export function ScannerEventInfo({
  event,
  globalSummary = null,
  onRefresh,
  isRefreshing = false,
  lastRefreshedAt = null,
  refreshError = null,
}: ScannerEventInfoProps) {
  const { dateText, timeText } = formatIstanbulDateRange(
    event.startsAt,
    event.endsAt,
  );
  const refreshedText = formatRefreshTime(lastRefreshedAt);

  return (
    <section className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-[#F5F9FF]">
            Etkinlik Bilgileri
          </h2>
          <p className="mt-0.5 text-[11px] text-[#A8B8CD]">
            Sunucu kaynaklı etkinlik özeti
          </p>
        </div>
        <EventStatusBadge status={event.status} />
      </div>

      <dl className="space-y-2.5 text-xs text-[#A8B8CD]">
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0">Etkinlik</dt>
          <dd className="text-right font-medium text-[#F5F9FF]">
            {event.title}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0">Tarih</dt>
          <dd className="text-right text-[#F5F9FF]">{dateText}</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0">Saat</dt>
          <dd className="text-right font-mono text-[#F5F9FF]">{timeText}</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0">Konum</dt>
          <dd className="text-right text-[#F5F9FF]">{event.location}</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0">Komite</dt>
          <dd className="text-right text-[#F5F9FF]">
            {event.committee?.name ?? "Genel Topluluk"}
          </dd>
        </div>
        <div className="border-t border-[#1B2B43] pt-2.5 space-y-1">
          <div className="flex items-center justify-between gap-3">
            <dt className="shrink-0 font-medium text-[#F5F9FF]">
              Toplam Kayıt
            </dt>
            <dd className="font-mono text-sm font-semibold tabular-nums text-[#2DD4BF]">
              {event._count.registrations}
              {event.capacity !== null ? ` / ${event.capacity}` : ""}
            </dd>
          </div>
          <p className="text-[11px] leading-relaxed text-[#A8B8CD]/85">
            İptal edilen kayıtlar dahil toplam kayıt sayısıdır; kesin yoklama
            sayısını göstermez.
          </p>
        </div>
      </dl>

      {/* Etkinlik geneli yoklama alanı (Backend özeti mevcutsa gösterilir) */}
      <div className="rounded-xl border border-[#1B2B43] bg-[#081321] p-3 text-xs">
        <p className="font-medium text-[#F5F9FF]">Etkinlik Geneli Yoklama</p>
        {globalSummary ? (
          <div className="mt-2 grid grid-cols-2 gap-2 tabular-nums">
            <div>
              <span className="text-[#A8B8CD]">Katılan: </span>
              <span className="font-mono font-semibold text-[#22C55E]">
                {globalSummary.attendedCount}
              </span>
            </div>
            <div>
              <span className="text-[#A8B8CD]">Kalan: </span>
              <span className="font-mono font-semibold text-[#F5F9FF]">
                {globalSummary.remainingCount}
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-1 text-[11px] leading-relaxed text-[#A8B8CD]">
            Tüm görevlileri kapsayan etkinlik geneli yoklama özeti için backend
            özet servisi henüz tanımlı değil.
          </p>
        )}
      </div>

      {onRefresh ? (
        <div className="space-y-2 border-t border-[#1B2B43] pt-3">
          {refreshError ? (
            <p role="alert" className="text-[11px] text-[#FCA5A5]">
              {refreshError}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[#A8B8CD]">
              {refreshedText ? `Son yenileme: ${refreshedText}` : ""}
            </span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039] disabled:cursor-not-allowed disabled:opacity-55"
            >
              <svg
                className={`h-3.5 w-3.5 text-[#22D3EE] ${isRefreshing ? "animate-spin" : ""}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                <path d="M16 16h5v5" />
              </svg>
              <span>
                {isRefreshing ? "Yenileniyor..." : "Etkinlik Bilgilerini Yenile"}
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
