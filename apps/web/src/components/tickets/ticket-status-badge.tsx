import type { MemberRegistrationStatus } from "@/lib/api/member-registrations";

export type EffectiveTicketDisplayState =
  | "ACTIVE"
  | "ATTENDED"
  | "CANCELLED"
  | "EVENT_COMPLETED"
  | "EVENT_CANCELLED"
  | "UNKNOWN";

export function resolveEffectiveTicketState(
  regStatus?: MemberRegistrationStatus | string | null,
  eventStatus?: string | null,
): EffectiveTicketDisplayState {
  if (regStatus === "CANCELLED") return "CANCELLED";
  if (regStatus === "ATTENDED") return "ATTENDED";
  if (regStatus !== "REGISTERED") return "UNKNOWN";

  if (eventStatus === "CANCELLED") return "EVENT_CANCELLED";
  if (eventStatus === "COMPLETED") return "EVENT_COMPLETED";
  if (eventStatus === "UPCOMING" || eventStatus === "ONGOING") return "ACTIVE";

  return "UNKNOWN";
}

export function TicketStatusBadge({
  state,
}: {
  state: EffectiveTicketDisplayState;
}) {
  switch (state) {
    case "ACTIVE":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#68F4CE]/45 bg-[#68F4CE]/12 px-3 py-1 text-[11px] font-semibold text-[#68F4CE]">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#68F4CE]"
            aria-hidden="true"
          />
          Aktif Bilet
        </span>
      );
    case "ATTENDED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          Katılım Sağlandı
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center rounded-full border border-red-400/40 bg-red-500/15 px-3 py-1 text-[11px] font-semibold text-red-200">
          Bilet İptal Edildi
        </span>
      );
    case "EVENT_CANCELLED":
      return (
        <span className="inline-flex items-center rounded-full border border-red-400/40 bg-red-500/15 px-3 py-1 text-[11px] font-semibold text-red-200">
          Etkinlik İptal Edildi
        </span>
      );
    case "EVENT_COMPLETED":
      return (
        <span className="inline-flex items-center rounded-full border border-[#28364C] bg-[#060E1C] px-3 py-1 text-[11px] font-semibold text-[#B2C2D6]">
          Etkinlik Sona Erdi
        </span>
      );
    case "UNKNOWN":
    default:
      return (
        <span className="inline-flex items-center rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-200">
          Durum Doğrulanamadı
        </span>
      );
  }
}
