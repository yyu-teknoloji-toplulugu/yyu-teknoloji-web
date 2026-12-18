"use client";

import { useEffect, useState } from "react";
import { validateDecodedQrStructure } from "@/lib/checkin/qr-format";

interface ManualTicketPanelProps {
  eventId: string;
  disabled?: boolean;
  isProcessing?: boolean;
  isCameraActive?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onSubmitTicket?: (code: string) => Promise<boolean | void> | boolean | void;
}

export function ManualTicketPanel({
  eventId,
  disabled = false,
  isProcessing = false,
  isCameraActive = false,
  expanded: controlledExpanded,
  onExpandedChange,
  onSubmitTicket,
}: ManualTicketPanelProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const expanded =
    controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const [ticketCode, setTicketCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [clipboardMessage, setClipboardMessage] = useState<string | null>(null);

  // Etkinlik değiştiğinde geçici bilet verisini temizle
  useEffect(() => {
    setTicketCode("");
    setValidationError(null);
    setClipboardMessage(null);
  }, [eventId]);

  const setExpanded = (next: boolean) => {
    if (isProcessing) return;
    if (controlledExpanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
    if (!next) {
      setTicketCode("");
      setValidationError(null);
      setClipboardMessage(null);
    }
  };

  const handlePaste = async () => {
    if (disabled || isProcessing) return;
    setClipboardMessage(null);
    setValidationError(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.readText !== "function"
    ) {
      setClipboardMessage(
        "Pano erişimi kullanılamıyor. Bilet kodunu manuel olarak yapıştırabilirsiniz.",
      );
      return;
    }

    try {
      const text = await navigator.clipboard.readText();
      if (!text || !text.trim()) {
        setClipboardMessage("Panoda yapıştırılacak bir bilet kodu bulunamadı.");
        return;
      }
      setTicketCode(text.trim());
    } catch {
      setClipboardMessage(
        "Pano erişimi kullanılamıyor. Bilet kodunu manuel olarak yapıştırabilirsiniz.",
      );
    }
  };

  const handleClear = () => {
    setTicketCode("");
    setValidationError(null);
    setClipboardMessage(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (disabled || isProcessing) return;

    setClipboardMessage(null);
    const trimmed = ticketCode.trim();
    if (!trimmed) {
      setValidationError("Lütfen bilet kodunu girin.");
      return;
    }

    const validation = validateDecodedQrStructure(trimmed, eventId);
    if (!validation.valid) {
      setValidationError(
        validation.status === "EVENT_MISMATCH"
          ? "Bu bilet seçili etkinliğe ait değil."
          : "Bilet kodu geçerli formatta değil.",
      );
      return;
    }

    setValidationError(null);
    const outcome = await onSubmitTicket?.(trimmed);
    if (outcome !== false) {
      setTicketCode("");
    }
  };

  return (
    <section className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        disabled={isProcessing}
        className="flex w-full items-center justify-between gap-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#2878FF] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <svg
              className="h-4 w-4 shrink-0 text-[#22D3EE]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="M6 8h.001" />
              <path d="M10 8h.001" />
              <path d="M14 8h.001" />
              <path d="M18 8h.001" />
              <path d="M8 12h.001" />
              <path d="M12 12h.001" />
              <path d="M16 12h.001" />
              <path d="M7 16h10" />
            </svg>
            <h2 className="text-[15px] font-semibold text-[#F5F9FF]">
              Manuel Bilet Doğrulama
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#A8B8CD]">
            Kamera kullanılamıyorsa QR bilet kodunu manuel olarak girebilirsiniz.
          </p>
        </div>
        <span className="shrink-0 rounded-lg border border-[#1B2B43] bg-[#081321] px-2.5 py-1 text-xs font-medium text-[#A8B8CD]">
          {expanded ? "Gizle" : "Aç"}
        </span>
      </button>

      {expanded ? (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="mt-4 space-y-3 border-t border-[#1B2B43] pt-4 transition-opacity duration-200"
        >
          {isCameraActive ? (
            <p className="rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3 py-1.5 text-[11px] text-[#A5F3FC]">
              Manuel giriş açıkken kamera QR taraması geçici olarak duraklatılır.
            </p>
          ) : null}

          <div>
            <label
              htmlFor={`manual-ticket-input-${eventId}`}
              className="block text-xs font-medium text-[#A8B8CD]"
            >
              Bilet Kodu
            </label>
            <input
              id={`manual-ticket-input-${eventId}`}
              type="text"
              value={ticketCode}
              onChange={(e) => {
                setTicketCode(e.target.value);
                if (validationError) setValidationError(null);
                if (clipboardMessage) setClipboardMessage(null);
              }}
              placeholder="Bilet kodunu girin veya yapıştırın"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={disabled || isProcessing}
              aria-invalid={Boolean(validationError)}
              className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 font-mono text-base sm:text-xs text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handlePaste()}
              disabled={disabled || isProcessing}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                className="h-3.5 w-3.5 text-[#22D3EE]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              </svg>
              <span>Yapıştır</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={!ticketCode || disabled || isProcessing}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 text-xs font-medium text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:text-[#F5F9FF] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Temizle</span>
            </button>
          </div>

          {validationError ? (
            <p role="alert" className="text-xs text-[#FCA5A5]">
              {validationError}
            </p>
          ) : null}

          {clipboardMessage ? (
            <p role="status" className="text-xs text-[#FCD34D]">
              {clipboardMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={disabled || isProcessing}
            className="w-full min-h-[44px] rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF] disabled:cursor-not-allowed disabled:border disabled:border-[#1B2B43] disabled:bg-[#081321] disabled:text-[#A8B8CD]"
          >
            {isProcessing ? "Bilet doğrulanıyor..." : "Bileti Doğrula"}
          </button>
        </form>
      ) : null}
    </section>
  );
}
