"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ClipboardListIcon } from "@/components/admin/admin-icons";
import { cn } from "@/lib/cn";
import type {
  AnalyticsTimeRange,
  ApplicationAnalytics,
  DashboardSectionState,
} from "@/types/dashboard";
import { DashboardWidgetContainer } from "./dashboard-widget-container";

const RANGE_OPTIONS: { value: AnalyticsTimeRange; label: string }[] = [
  { value: "7d", label: "Son 7 Gün" },
  { value: "30d", label: "Son 30 Gün" },
  { value: "90d", label: "Son 90 Gün" },
  { value: "12m", label: "Son 12 Ay" },
];

interface ApplicationAnalyticsChartProps {
  section: DashboardSectionState<ApplicationAnalytics>;
  range: AnalyticsTimeRange;
  onRangeChange: (range: AnalyticsTimeRange) => void;
  loading: boolean;
  onRetry: () => void;
}

export function ApplicationAnalyticsChart({
  section,
  range,
  onRangeChange,
  loading,
  onRetry,
}: ApplicationAnalyticsChartProps) {
  const gradientId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(520);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width && width > 200) {
        setChartWidth(Math.round(width));
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const data = section.data;
  const points = useMemo(() => data?.points ?? [], [data]);
  const isEmpty = !loading && !section.error && points.length === 0;

  const chartHeight = 210;
  const padLeft = 34;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 32;
  const innerWidth = Math.max(chartWidth - padLeft - padRight, 120);
  const innerHeight = chartHeight - padTop - padBottom;

  const maxValue = useMemo(() => {
    const rawMax = Math.max(...points.map((p) => p.createdCount), 4);
    return Math.ceil(rawMax * 1.15);
  }, [points]);

  const coords = useMemo(() => {
    if (points.length === 0) return [];
    return points.map((point, index) => {
      const x =
        points.length === 1
          ? padLeft + innerWidth / 2
          : padLeft + (index / (points.length - 1)) * innerWidth;
      const y =
        padTop + innerHeight - (point.createdCount / maxValue) * innerHeight;
      return { ...point, x, y };
    });
  }, [points, innerWidth, innerHeight, maxValue]);

  const { linePath, areaPath } = useMemo(() => {
    if (coords.length === 0) return { linePath: "", areaPath: "" };
    if (coords.length === 1) {
      const pt = coords[0];
      return {
        linePath: `M ${pt.x} ${pt.y}`,
        areaPath: `M ${pt.x} ${padTop + innerHeight} L ${pt.x} ${pt.y} L ${pt.x} ${padTop + innerHeight} Z`,
      };
    }

    let line = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const cpX = (p0.x + p1.x) / 2;
      line += ` C ${cpX} ${p0.y}, ${cpX} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    const baseLineY = padTop + innerHeight;
    const area = `${line} L ${coords[coords.length - 1].x} ${baseLineY} L ${coords[0].x} ${baseLineY} Z`;
    return { linePath: line, areaPath: area };
  }, [coords, innerHeight]);

  const activePoint =
    hoveredIndex !== null && coords[hoveredIndex] ? coords[hoveredIndex] : null;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <DashboardWidgetContainer
      title="Başvuru Analizi"
      subtitle="Oluşturulma tarihine göre başvuru yoğunluğu"
      icon={<ClipboardListIcon className="h-4 w-4" />}
      iconToneClass="border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]"
      source={section.source}
      loading={loading}
      error={section.error}
      unavailableReason={section.unavailableReason}
      isEmpty={isEmpty}
      emptyTitle="Başvuru verisi bulunmuyor"
      emptyDescription="Seçilen zaman aralığında görüntülenecek başvuru kaydı yok."
      onRetry={onRetry}
      headerAction={
        <div
          role="group"
          aria-label="Zaman aralığı seçimi"
          className="flex flex-wrap items-center gap-1 rounded-[10px] border border-[#1B2B43] bg-[#081321] p-1"
        >
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onRangeChange(opt.value)}
                className={cn(
                  "rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#2878FF]",
                  active
                    ? "bg-[#2878FF] text-white"
                    : "text-[#A8B8CD] hover:text-[#F5F9FF]",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      }
    >
      {data ? (
        <figure className="space-y-4">
          {/* Mevcut Durum Özet Kutuları */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2">
              <p className="text-[11px] text-[#A8B8CD]">Toplam</p>
              <p className="mt-0.5 font-mono text-base font-semibold text-[#F5F9FF]">
                {data.totalsByCurrentStatus.total}
              </p>
            </div>
            <div className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2">
              <p className="text-[11px] text-[#86EFAC]">Onaylanan</p>
              <p className="mt-0.5 font-mono text-base font-semibold text-[#F5F9FF]">
                {data.totalsByCurrentStatus.approved}
              </p>
            </div>
            <div className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2">
              <p className="text-[11px] text-[#FCD34D]">Bekleyen</p>
              <p className="mt-0.5 font-mono text-base font-semibold text-[#F5F9FF]">
                {data.totalsByCurrentStatus.pending}
              </p>
            </div>
            <div className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2">
              <p className="text-[11px] text-[#FCA5A5]">Reddedilen</p>
              <p className="mt-0.5 font-mono text-base font-semibold text-[#F5F9FF]">
                {data.totalsByCurrentStatus.rejected}
              </p>
            </div>
          </div>

          {/* Responsive Alan Grafiği */}
          <div ref={containerRef} className="relative w-full">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="h-[210px] w-full overflow-visible"
              role="img"
              aria-label={`Başvuru analizi grafiği (${RANGE_OPTIONS.find((r) => r.value === range)?.label ?? range}): Toplam ${data.totalsByCurrentStatus.total} başvuru.`}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Yatay Izgara Çizgileri ve Y Eksen Etiketleri */}
              {gridTicks.map((ratio) => {
                const y = padTop + innerHeight - ratio * innerHeight;
                const tickVal = Math.round(ratio * maxValue);
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      stroke="#1B2B43"
                      strokeDasharray={ratio === 0 ? undefined : "3 3"}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#A8B8CD] font-mono text-[10px]"
                    >
                      {tickVal}
                    </text>
                  </g>
                );
              })}

              {/* Alan Dolgusu & Çizgi */}
              {areaPath ? (
                <path d={areaPath} fill={`url(#${gradientId})`} />
              ) : null}
              {linePath ? (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#2DD4BF"
                  strokeWidth={2.25}
                  strokeLinecap="round"
                />
              ) : null}

              {/* Veri Noktaları ve Etkileşim Alanları */}
              {coords.map((pt, idx) => {
                const isActive = hoveredIndex === idx;
                return (
                  <g key={pt.key}>
                    <text
                      x={pt.x}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      className="fill-[#A8B8CD] text-[10px]"
                    >
                      {pt.label}
                    </text>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5 : 3.2}
                      fill={isActive ? "#22D3EE" : "#2DD4BF"}
                      stroke="#0D192B"
                      strokeWidth={2}
                    />
                    <rect
                      x={pt.x - Math.max(innerWidth / coords.length / 2, 14)}
                      y={padTop}
                      width={Math.max(innerWidth / coords.length, 28)}
                      height={innerHeight + 16}
                      fill="transparent"
                      tabIndex={0}
                      role="button"
                      aria-label={`${pt.label}: ${pt.createdCount} yeni başvuru`}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onFocus={() => setHoveredIndex(idx)}
                      onBlur={() => setHoveredIndex(null)}
                      className="cursor-pointer outline-none"
                    />
                  </g>
                );
              })}
            </svg>

            {activePoint ? (
              <div
                role="status"
                className="pointer-events-none absolute right-2 top-1 rounded-lg border border-[#304968] bg-[#080F1D]/95 px-3 py-1.5 text-xs shadow-lg"
              >
                <span className="font-medium text-[#F5F9FF]">
                  {activePoint.label}:
                </span>{" "}
                <span className="font-mono font-semibold text-[#2DD4BF]">
                  {activePoint.createdCount} başvuru
                </span>
              </div>
            ) : null}
          </div>

          <figcaption className="text-[11px] leading-relaxed text-[#A8B8CD]">
            {data.note}
          </figcaption>
        </figure>
      ) : null}
    </DashboardWidgetContainer>
  );
}
