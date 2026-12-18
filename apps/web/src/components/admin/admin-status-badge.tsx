import { cn } from "@/lib/cn";

export type AdminBadgeTone =
  | "neutral"
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "danger";

const TONE_CLASSES: Record<AdminBadgeTone, string> = {
  neutral: "border-[#1E3048] bg-[#122035] text-[#B7C5D8]",
  primary: "border-[#2878FF]/40 bg-[#2878FF]/15 text-[#7FB0FF]",
  accent: "border-[#2DD4BF]/40 bg-[#2DD4BF]/15 text-[#5EEAD4]",
  success: "border-[#22C55E]/40 bg-[#22C55E]/15 text-[#86EFAC]",
  warning: "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D]",
  danger: "border-[#EF4444]/40 bg-[#EF4444]/15 text-[#FCA5A5]",
};

interface AdminStatusBadgeProps {
  label: string;
  tone?: AdminBadgeTone;
  className?: string;
}

export function AdminStatusBadge({
  label,
  tone = "neutral",
  className,
}: AdminStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium tracking-wide",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}
