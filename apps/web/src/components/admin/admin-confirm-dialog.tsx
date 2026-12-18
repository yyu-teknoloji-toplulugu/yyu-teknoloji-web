"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "@/components/admin/admin-icons";
import { cn } from "@/lib/cn";

interface AdminConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  highlightText?: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  loading?: boolean;
  error?: string | null;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  children?: ReactNode;
}

export function AdminConfirmDialog({
  open,
  title,
  description,
  highlightText,
  confirmLabel,
  cancelLabel = "Vazgeç",
  tone = "primary",
  loading = false,
  error = null,
  onConfirm,
  onCancel,
  children,
}: AdminConfirmDialogProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) {
        onCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#02050B]/80 backdrop-blur-xs"
        onClick={() => {
          if (!loading) onCancel();
        }}
      />
      <div className="yyu-admin-dropdown relative z-10 w-full max-w-md rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <h2
            id="admin-confirm-dialog-title"
            className="font-display text-lg font-bold text-[#F5F9FF]"
          >
            {title}
          </h2>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:text-[#F5F9FF] disabled:opacity-50"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#A8B8CD]">
          {description}
        </p>

        {highlightText ? (
          <div className="mt-3 rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-sm font-medium text-[#F5F9FF]">
            {highlightText}
          </div>
        ) : null}

        {children ? <div className="mt-3">{children}</div> : null}

        {error ? (
          <div
            role="alert"
            className="mt-3 rounded-[10px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2 text-xs text-[#FCA5A5]"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 py-2 text-sm font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={cn(
              "rounded-[10px] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60",
              tone === "danger"
                ? "bg-[#EF4444] hover:bg-[#DC2626]"
                : "bg-[#2878FF] hover:bg-[#438AFF]",
            )}
          >
            {loading ? "İşleniyor..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
