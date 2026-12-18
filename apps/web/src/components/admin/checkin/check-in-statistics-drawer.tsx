"use client";

import type { CheckInSessionStats } from "@/hooks/use-check-in-session-stats";
import { CheckInSessionStatistics } from "./check-in-session-statistics";

interface CheckInStatisticsDrawerProps {
  stats: CheckInSessionStats;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isProcessing?: boolean;
  isDemo?: boolean;
  isPreview?: boolean;
  onResetStats?: () => void;
}

export function CheckInStatisticsDrawer({
  stats,
  open,
  onOpenChange,
  isProcessing = false,
  isDemo = false,
  isPreview = false,
  onResetStats,
}: CheckInStatisticsDrawerProps) {
  return (
    <div className="space-y-3 lg:hidden">
      {/* Kompakt Mobil Özet Şeridi */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] px-3.5 py-2.5">
        <div className="flex items-center gap-3 text-xs tabular-nums">
          <span className="inline-flex items-center gap-1 text-[#4ADE80]">
            <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
            <strong className="font-mono">{stats.successfulCheckIns}</strong>
            <span className="text-[11px] text-[#A8B8CD]">Başarılı</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#FCD34D]">
            <span className="h-2 w-2 rounded-full bg-[#F59E0B]" aria-hidden="true" />
            <strong className="font-mono">{stats.duplicateCheckIns}</strong>
            <span className="text-[11px] text-[#A8B8CD]">Mükerrer</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#FCA5A5]">
            <span className="h-2 w-2 rounded-full bg-[#EF4444]" aria-hidden="true" />
            <strong className="font-mono">{stats.invalidTickets}</strong>
            <span className="text-[11px] text-[#A8B8CD]">Geçersiz</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          className="min-h-[38px] rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 text-xs font-semibold text-[#22D3EE] transition-colors duration-150 hover:border-[#22D3EE]/50"
        >
          {open ? "İstatistikleri Gizle" : "İstatistikleri Gör"}
        </button>
      </div>

      {open ? (
        <div className="pb-[env(safe-area-inset-bottom)] transition-all duration-200">
          <CheckInSessionStatistics
            stats={stats}
            isProcessing={isProcessing}
            isDemo={isDemo}
            isPreview={isPreview}
            onResetStats={onResetStats}
          />
        </div>
      ) : null}
    </div>
  );
}
