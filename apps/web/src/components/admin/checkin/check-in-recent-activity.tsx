import type { SessionActivityItem } from "@/hooks/use-check-in-session-stats";
import type { CheckInOutcomeCode } from "@/types/checkin-admin";

function formatActivityTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--:--:--";
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function getOutcomeDotColor(outcome: CheckInOutcomeCode): string {
  switch (outcome) {
    case "SUCCESS":
      return "bg-[#22C55E]";
    case "ALREADY_CHECKED_IN":
      return "bg-[#F59E0B]";
    case "WRONG_EVENT":
      return "bg-[#F97316]";
    case "NETWORK_ERROR":
      return "bg-[#94A3B8]";
    case "INVALID_TICKET":
    case "CANCELLED_REGISTRATION":
    default:
      return "bg-[#EF4444]";
  }
}

export function CheckInRecentActivity({
  items,
}: {
  items: SessionActivityItem[];
}) {
  return (
    <div className="space-y-2 rounded-xl border border-[#1B2B43] bg-[#081321] p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-[#F5F9FF]">Son İşlemler</h3>
        <span className="text-[10px] text-[#A8B8CD]">
          Bu oturum (en fazla 10)
        </span>
      </div>

      {items.length === 0 ? (
        <p className="py-2 text-center text-[11px] text-[#A8B8CD]">
          Henüz tamamlanan doğrulama işlemi yok.
        </p>
      ) : (
        <ul className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#1B2B43]/70 bg-[#0D192B]/80 px-2.5 py-1.5 text-[11px]"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${getOutcomeDotColor(item.outcome)}`}
                />
                <span className="truncate font-medium text-[#F5F9FF]">
                  {item.label}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#A8B8CD]">
                {item.source === "CAMERA" ? "Kamera" : "Manuel"} ·{" "}
                {formatActivityTime(item.timestamp)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
