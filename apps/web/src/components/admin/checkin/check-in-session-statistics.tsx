"use client";

import { useState } from "react";
import type { CheckInSessionStats } from "@/hooks/use-check-in-session-stats";
import { CheckInRecentActivity } from "./check-in-recent-activity";
import { CheckInSessionDuration } from "./check-in-session-duration";
import { CheckInSourceDistribution } from "./check-in-source-distribution";
import { ResetSessionStatsDialog } from "./reset-session-stats-dialog";

interface CheckInSessionStatisticsProps {
  stats: CheckInSessionStats;
  isProcessing?: boolean;
  isDemo?: boolean;
  isPreview?: boolean;
  onResetStats?: () => void;
}

function CheckInStatCard({
  label,
  value,
  accentColor,
  icon,
}: {
  label: string;
  value: number;
  accentColor: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#1B2B43] bg-[#081321] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[#A8B8CD]">{label}</span>
        <span style={{ color: accentColor }} aria-hidden="true">
          {icon}
        </span>
      </div>
      <p
        className="mt-1.5 font-mono text-2xl font-bold tabular-nums transition-opacity duration-200"
        style={{ color: accentColor }}
      >
        {value}
      </p>
    </div>
  );
}

export function CheckInSessionStatistics({
  stats,
  isProcessing = false,
  isDemo = false,
  isPreview = false,
  onResetStats,
}: CheckInSessionStatisticsProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <section className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-[#F5F9FF]">
            Tarama Oturumu
          </h2>
          <p className="mt-0.5 text-[11px] text-[#A8B8CD]">
            Bu cihazdaki mevcut oturum
          </p>
        </div>
        {isPreview ? (
          <span className="rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2 py-0.5 font-mono text-[10px] text-[#FCD34D]">
            ÖNİZLEME
          </span>
        ) : isDemo ? (
          <span className="rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-2 py-0.5 font-mono text-[10px] text-[#22D3EE]">
            DEMO OTURUM
          </span>
        ) : null}
      </div>

      {/* 4 Ana İstatistik Kartı */}
      <div className="grid grid-cols-2 gap-2.5">
        <CheckInStatCard
          label="Başarılı Giriş"
          value={stats.successfulCheckIns}
          accentColor="#22C55E"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          }
        />
        <CheckInStatCard
          label="Mükerrer Bilet"
          value={stats.duplicateCheckIns}
          accentColor="#F59E0B"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l3 2" />
            </svg>
          }
        />
        <CheckInStatCard
          label="Geçersiz Bilet"
          value={stats.invalidTickets}
          accentColor="#EF4444"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="m15 9-6 6" />
              <path d="m9 9 6 6" />
            </svg>
          }
        />
        <CheckInStatCard
          label="Toplam Doğrulama"
          value={stats.totalVerificationAttempts}
          accentColor="#2878FF"
          icon={
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <path d="M7 12h10" />
            </svg>
          }
        />
      </div>

      {/* Ek Sonuç Dağılımı */}
      <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#1B2B43] bg-[#081321] px-3 py-2 text-center text-[11px] tabular-nums">
        <div>
          <span className="block text-[#A8B8CD]">Yanlış Etkinlik</span>
          <span className="font-mono font-semibold text-[#F97316]">
            {stats.wrongEventTickets}
          </span>
        </div>
        <div>
          <span className="block text-[#A8B8CD]">İptal Kayıt</span>
          <span className="font-mono font-semibold text-[#FCA5A5]">
            {stats.cancelledRegistrations}
          </span>
        </div>
        <div>
          <span className="block text-[#A8B8CD]">Belirsiz Ağ</span>
          <span className="font-mono font-semibold text-[#CBD5E1]">
            {stats.uncertainNetworkResults}
          </span>
        </div>
      </div>

      <CheckInSessionDuration
        sessionStartedAt={stats.sessionStartedAt}
        active={!isPreview}
      />

      <CheckInSourceDistribution
        cameraAttempts={stats.cameraAttempts}
        manualAttempts={stats.manualAttempts}
      />

      <CheckInRecentActivity items={stats.recentActivity} />

      {onResetStats ? (
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={isProcessing || stats.totalVerificationAttempts === 0}
          className="w-full min-h-[42px] rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 text-xs font-medium text-[#A8B8CD] transition-colors duration-150 hover:border-[#EF4444]/50 hover:text-[#FCA5A5] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Oturum İstatistiklerini Sıfırla
        </button>
      ) : null}

      <ResetSessionStatsDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onResetStats?.();
        }}
      />
    </section>
  );
}
