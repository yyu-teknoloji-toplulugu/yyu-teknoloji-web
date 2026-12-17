"use client";

import { useEffect } from "react";

interface ResetSessionStatsDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetSessionStatsDialog({
  open,
  onCancel,
  onConfirm,
}: ResetSessionStatsDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-stats-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02060D]/80 p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#1B2B43] bg-[#0D192B] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          id="reset-stats-title"
          className="text-base font-bold text-[#F5F9FF]"
        >
          Oturum İstatistiklerini Sıfırla
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[#A8B8CD]">
          Bu cihazdaki tarama istatistikleri ve son işlemler temizlenecektir.
          Veritabanındaki katılım kayıtları etkilenmeyecektir.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968]"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] rounded-[10px] bg-[#EF4444] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#DC2626]"
          >
            Sıfırla
          </button>
        </div>
      </div>
    </div>
  );
}
