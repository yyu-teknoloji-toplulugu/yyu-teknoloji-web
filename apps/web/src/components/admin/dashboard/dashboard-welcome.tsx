"use client";

import { useEffect, useState } from "react";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { ROLE_LABELS } from "@/lib/admin/permissions";
import type { UserRole } from "@/types/admin";
import { DashboardRefreshButton } from "./dashboard-refresh-button";

interface DashboardWelcomeProps {
  fullName: string;
  role: UserRole;
  isRefreshing: boolean;
  lastUpdatedAt: number | null;
  refreshFeedback: { type: "success" | "error"; message: string } | null;
  onRefresh: () => void;
}

function getIstanbulGreeting(hour: number): string {
  if (hour >= 5 && hour <= 11) return "Günaydın";
  if (hour >= 12 && hour <= 17) return "İyi günler";
  if (hour >= 18 && hour <= 22) return "İyi akşamlar";
  return "İyi geceler";
}

export function DashboardWelcome({
  fullName,
  role,
  isRefreshing,
  lastUpdatedAt,
  refreshFeedback,
  onRefresh,
}: DashboardWelcomeProps) {
  const [dateLabel, setDateLabel] = useState<string | null>(null);
  const [greeting, setGreeting] = useState<string>("Hoş geldiniz");

  useEffect(() => {
    try {
      const now = new Date();
      const hourStr = new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        hour: "2-digit",
        hour12: false,
      }).format(now);
      const hour = Number.parseInt(hourStr, 10);
      if (!Number.isNaN(hour)) {
        setGreeting(getIstanbulGreeting(hour));
      }

      const formattedDate = new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        day: "numeric",
        month: "long",
        year: "numeric",
        weekday: "long",
      }).format(now);
      setDateLabel(formattedDate);
    } catch {
      setGreeting("Hoş geldiniz");
    }
  }, []);

  const firstName = fullName.split(" ").filter(Boolean)[0] ?? fullName;
  const lastUpdatedText = lastUpdatedAt
    ? new Intl.DateTimeFormat("tr-TR", {
        timeZone: "Europe/Istanbul",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date(lastUpdatedAt))
    : null;

  return (
    <section
      aria-label="Yönetim özeti"
      className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <AdminStatusBadge label={ROLE_LABELS[role]} tone="accent" />
            {dateLabel ? (
              <span className="text-xs font-medium text-[#A8B8CD]">
                {dateLabel}
              </span>
            ) : null}
          </div>

          <h1 className="font-display text-[26px] font-bold leading-tight tracking-tight text-[#F5F9FF] sm:text-[30px]">
            {greeting}, {firstName}
          </h1>

          <p className="text-sm text-[#A8B8CD]">
            Topluluğun güncel durumunu buradan takip edebilirsiniz.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          <DashboardRefreshButton
            isRefreshing={isRefreshing}
            onRefresh={onRefresh}
          />
          {lastUpdatedText ? (
            <p className="font-mono text-[11px] text-[#A8B8CD]">
              Son güncelleme: {lastUpdatedText}
            </p>
          ) : null}
        </div>
      </div>

      {refreshFeedback ? (
        <div
          role="status"
          aria-live="polite"
          className={
            refreshFeedback.type === "error"
              ? "mt-4 rounded-[10px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2 text-xs text-[#FCA5A5]"
              : "mt-4 rounded-[10px] border border-[#22C55E]/35 bg-[#22C55E]/10 px-3.5 py-2 text-xs text-[#86EFAC]"
          }
        >
          {refreshFeedback.message}
        </div>
      ) : null}
    </section>
  );
}
