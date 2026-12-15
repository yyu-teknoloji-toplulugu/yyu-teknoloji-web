"use client";

import { RefreshCwIcon } from "@/components/admin/admin-icons";
import { cn } from "@/lib/cn";

interface DashboardRefreshButtonProps {
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function DashboardRefreshButton({
  isRefreshing,
  onRefresh,
}: DashboardRefreshButtonProps) {
  return (
    <button
      type="button"
      onClick={onRefresh}
      disabled={isRefreshing}
      aria-busy={isRefreshing}
      className={cn(
        "inline-flex items-center gap-2 rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-3.5 py-2 text-[13px] font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2878FF] disabled:cursor-not-allowed disabled:opacity-60",
      )}
    >
      <RefreshCwIcon
        className={cn(
          "h-3.5 w-3.5 text-[#2DD4BF]",
          isRefreshing && "animate-spin",
        )}
      />
      <span>{isRefreshing ? "Yenileniyor..." : "Verileri Yenile"}</span>
    </button>
  );
}
