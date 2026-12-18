"use client";

import { useSessionDuration } from "@/hooks/use-session-duration";

export function CheckInSessionDuration({
  sessionStartedAt,
  active = true,
}: {
  sessionStartedAt: string | null;
  active?: boolean;
}) {
  const formatted = useSessionDuration({ sessionStartedAt, active });

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#1B2B43] bg-[#081321] px-3 py-2 text-xs">
      <div className="min-w-0">
        <span className="text-[#A8B8CD]">Oturum Süresi</span>
        <span className="block text-[10px] text-[#64748B]">
          Duraklatma süreleri dahildir
        </span>
      </div>
      <span className="font-mono text-sm font-semibold tabular-nums text-[#F5F9FF]">
        {formatted}
      </span>
    </div>
  );
}
