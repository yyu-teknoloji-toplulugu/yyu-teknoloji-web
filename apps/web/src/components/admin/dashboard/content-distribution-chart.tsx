"use client";

import { useMemo, useState } from "react";
import { FileTextIcon } from "@/components/admin/admin-icons";
import type {
  ContentDistribution,
  DashboardSectionState,
} from "@/types/dashboard";
import { DashboardWidgetContainer } from "./dashboard-widget-container";

interface ContentDistributionChartProps {
  section: DashboardSectionState<ContentDistribution>;
  loading: boolean;
  onRetry: () => void;
}

export function ContentDistributionChart({
  section,
  loading,
  onRetry,
}: ContentDistributionChartProps) {
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);
  const data = section.data;
  const isEmpty = !loading && !section.error && (!data || data.total === 0);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    if (!data || data.total === 0) return [];
    let accumulated = 0;
    return data.items
      .filter((item) => item.count > 0)
      .map((item) => {
        const fraction = item.count / data.total;
        const length = fraction * circumference;
        const offset = -accumulated;
        accumulated += length;
        return { ...item, length, offset };
      });
  }, [data, circumference]);

  const activeItem = data?.items.find((item) => item.status === hoveredStatus);

  return (
    <DashboardWidgetContainer
      title="İçerik Dağılımı"
      subtitle="Yetkili olduğunuz yazıların yayın durumu"
      icon={<FileTextIcon className="h-4 w-4" />}
      iconToneClass="border-[#A78BFA]/30 bg-[#A78BFA]/10 text-[#A78BFA]"
      source={section.source}
      loading={loading}
      error={section.error}
      unavailableReason={section.unavailableReason}
      isEmpty={isEmpty}
      emptyTitle="Henüz yayınlanmış içerik bulunmuyor"
      emptyDescription="Yetkili olduğunuz alanda taslak, incelemede veya yayında yazı bulunamadı."
      onRetry={onRetry}
    >
      {data && data.total > 0 ? (
        <figure className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex shrink-0 items-center justify-center">
            <svg
              width="156"
              height="156"
              viewBox="0 0 156 156"
              role="img"
              aria-label={`İçerik dağılımı grafiği: Toplam ${data.total} yazı. ${data.items.map((i) => `${i.label} ${i.count} (%${i.percentage})`).join(", ")}.`}
            >
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke="#1B2B43"
                strokeWidth="16"
              />
              {segments.map((seg) => {
                const isActive = hoveredStatus === seg.status;
                return (
                  <circle
                    key={seg.status}
                    cx="78"
                    cy="78"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isActive ? 19 : 16}
                    strokeDasharray={`${seg.length} ${circumference}`}
                    strokeDashoffset={seg.offset}
                    transform="rotate(-90 78 78)"
                    tabIndex={0}
                    role="button"
                    aria-label={`${seg.label}: ${seg.count} yazı (%${seg.percentage})`}
                    onMouseEnter={() => setHoveredStatus(seg.status)}
                    onMouseLeave={() => setHoveredStatus(null)}
                    onFocus={() => setHoveredStatus(seg.status)}
                    onBlur={() => setHoveredStatus(null)}
                    className="cursor-pointer transition-[stroke-width] duration-150 outline-none"
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-2xl font-bold text-[#F5F9FF]">
                {activeItem ? activeItem.count : data.total}
              </span>
              <span className="text-[11px] font-medium text-[#A8B8CD]">
                {activeItem ? activeItem.label : "Toplam Yazı"}
              </span>
            </div>
          </div>

          <figcaption className="w-full space-y-2.5">
            {data.items.map((item) => (
              <div
                key={item.status}
                onMouseEnter={() => setHoveredStatus(item.status)}
                onMouseLeave={() => setHoveredStatus(null)}
                className="flex items-center justify-between gap-3 rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 transition-colors duration-150 hover:border-[#304968]"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[13px] font-medium text-[#F5F9FF]">
                    {item.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="font-semibold text-[#F5F9FF]">
                    {item.count}
                  </span>
                  <span className="text-[#A8B8CD]">(%{item.percentage})</span>
                </div>
              </div>
            ))}
          </figcaption>
        </figure>
      ) : null}
    </DashboardWidgetContainer>
  );
}
