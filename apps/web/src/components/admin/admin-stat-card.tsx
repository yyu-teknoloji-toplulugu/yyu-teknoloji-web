import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type AdminStatAccent =
  | "primary"
  | "accent"
  | "purple"
  | "success"
  | "warning";

const ICON_TONE: Record<AdminStatAccent, string> = {
  primary: "border-[#2878FF]/30 bg-[#2878FF]/12 text-[#438AFF]",
  accent: "border-[#2DD4BF]/30 bg-[#2DD4BF]/12 text-[#2DD4BF]",
  purple: "border-[#A78BFA]/30 bg-[#A78BFA]/12 text-[#A78BFA]",
  success: "border-[#22C55E]/30 bg-[#22C55E]/12 text-[#22C55E]",
  warning: "border-[#F59E0B]/30 bg-[#F59E0B]/12 text-[#F59E0B]",
};

interface AdminStatCardProps {
  label: string;
  value: ReactNode;
  helperText?: string;
  icon?: ReactNode;
  accent?: AdminStatAccent;
  className?: string;
}

export function AdminStatCard({
  label,
  value,
  helperText,
  icon,
  accent = "primary",
  className,
}: AdminStatCardProps) {
  return (
    <div
      className={cn(
        "yyu-admin-card flex h-full flex-col justify-between rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 hover:border-[#304968]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-[#A8B8CD]">{label}</p>
        {icon ? (
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border",
              ICON_TONE[accent],
            )}
          >
            {icon}
          </div>
        ) : null}
      </div>

      <div className="mt-4">
        <p className="font-mono text-[32px] font-semibold leading-none tracking-tight text-[#F5F9FF]">
          {value ?? "—"}
        </p>
        {helperText ? (
          <p className="mt-2.5 text-[13px] leading-snug text-[#A8B8CD]">
            {helperText}
          </p>
        ) : null}
      </div>
    </div>
  );
}
