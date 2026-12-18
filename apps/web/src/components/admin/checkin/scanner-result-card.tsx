"use client";

import type { CheckInResult } from "@/types/checkin-admin";

function formatCheckInTime(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function ScannerResultCard({
  result,
  selectedEventTitle,
  onReset,
}: {
  result: CheckInResult | null;
  selectedEventTitle?: string;
  onReset?: () => void;
}) {
  if (!result) return null;

  const formattedTime = formatCheckInTime(result.data?.checkedInAt);

  const tone = (() => {
    switch (result.outcome) {
      case "SUCCESS":
        return {
          border: "border-[#22C55E]/40 bg-[#22C55E]/10",
          title: "Giriş Onaylandı",
          defaultMessage: "Katılım kaydı başarıyla oluşturuldu.",
          actionLabel: "Sonraki Bileti Tara",
          titleColor: "text-[#4ADE80]",
          iconColor: "text-[#22C55E]",
        };
      case "ALREADY_CHECKED_IN":
        return {
          border: "border-[#F59E0B]/45 bg-[#F59E0B]/10",
          title: "Bu Bilet Daha Önce Kullanılmış",
          defaultMessage: "Bu katılımcının yoklaması daha önce alınmıştır.",
          actionLabel: "Sonraki Bileti Tara",
          titleColor: "text-[#FCD34D]",
          iconColor: "text-[#F59E0B]",
        };
      case "WRONG_EVENT":
        return {
          border: "border-[#EF4444]/45 bg-[#EF4444]/10",
          title: "Farklı Etkinlik Bileti",
          defaultMessage:
            "Bu bilet seçili etkinliğe ait değil. Lütfen doğru etkinliğin biletini okutun.",
          actionLabel: "Tekrar Tara",
          titleColor: "text-[#FCA5A5]",
          iconColor: "text-[#EF4444]",
        };
      case "CANCELLED_REGISTRATION":
        return {
          border: "border-[#EF4444]/45 bg-[#EF4444]/10",
          title: "İptal Edilmiş Bilet",
          defaultMessage: "Bu etkinliğe ait katılımcı kaydı iptal edilmiştir.",
          actionLabel: "Tekrar Tara",
          titleColor: "text-[#FCA5A5]",
          iconColor: "text-[#EF4444]",
        };
      case "NETWORK_ERROR":
        return {
          border: "border-[#304968] bg-[#112039]",
          title: "İşlem sonucu doğrulanamadı.",
          defaultMessage:
            "Bağlantı kesilmiş olabilir. Katılım durumunu kontrol etmek için bileti yeniden okutun.",
          actionLabel: "Tekrar Tara",
          titleColor: "text-[#F5F9FF]",
          iconColor: "text-[#F59E0B]",
        };
      default:
        return {
          border: "border-[#EF4444]/45 bg-[#EF4444]/10",
          title: "Geçersiz Bilet",
          defaultMessage: "Bu QR koduna ait geçerli bir etkinlik kaydı bulunamadı.",
          actionLabel: "Tekrar Tara",
          titleColor: "text-[#FCA5A5]",
          iconColor: "text-[#EF4444]",
        };
    }
  })();

  const displayMessage = result.message || tone.defaultMessage;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-[16px] border p-4 transition-all duration-250 ${tone.border}`}
    >
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 shrink-0 ${tone.iconColor}`} aria-hidden="true">
          {result.outcome === "SUCCESS" ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          ) : result.outcome === "ALREADY_CHECKED_IN" || result.outcome === "NETWORK_ERROR" ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <line x1="12" x2="12" y1="9" y2="13" />
              <line x1="12" x2="12.01" y1="17" y2="17" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" x2="9" y1="9" y2="15" />
              <line x1="9" x2="15" y1="9" y2="15" />
            </svg>
          )}
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={`text-sm font-semibold ${tone.titleColor}`}>
              {tone.title}
            </h3>
            {result.isMockData ? (
              <span className="rounded bg-[#050A13]/60 px-1.5 py-0.5 font-mono text-[10px] text-[#A8B8CD]">
                ÖNİZLEME
              </span>
            ) : null}
          </div>

          <p className="text-xs leading-relaxed text-[#F5F9FF]/90">
            {displayMessage}
          </p>

          {result.outcome === "WRONG_EVENT" && selectedEventTitle ? (
            <p className="text-[11px] text-[#A8B8CD]">
              Seçili Etkinlik:{" "}
              <span className="font-medium text-[#F5F9FF]">
                {selectedEventTitle}
              </span>
            </p>
          ) : null}

          {result.data?.attendee ? (
            <div className="mt-2 rounded-xl border border-[#1B2B43]/70 bg-[#050A13]/60 px-3 py-2 text-xs">
              <p className="font-semibold text-[#F5F9FF]">
                {result.data.attendee.fullName}
              </p>
              {result.data.attendee.department ? (
                <p className="text-[#A8B8CD]">
                  {result.data.attendee.department}
                </p>
              ) : null}
              {formattedTime ? (
                <p className="mt-1 font-mono text-[11px] text-[#2DD4BF]">
                  Yoklama Zamanı: {formattedTime}
                </p>
              ) : null}
            </div>
          ) : null}

          {onReset ? (
            <div className="pt-2">
              <button
                type="button"
                onClick={onReset}
                className="min-h-[44px] rounded-[10px] bg-[#2878FF] px-4 py-2 text-xs font-semibold text-white transition-colors duration-120 hover:bg-[#438AFF]"
              >
                {tone.actionLabel}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
