"use client";

import { useState } from "react";
import {
  INITIAL_SESSION_STATS,
  type CheckInSessionStats,
} from "@/hooks/use-check-in-session-stats";
import type { CheckInResult, ScannerState } from "@/types/checkin-admin";
import type { AdminEventListItem } from "@/types/event-admin";
import { CheckInWorkspace } from "./checkin-workspace";

const SYNTHETIC_EVENT: AdminEventListItem = {
  id: "dev-preview-event",
  title: "YYÜ Yapay Zekâ ve Web Teknolojileri Zirvesi (Önizleme)",
  slug: "yyu-yapay-zeka-zirvesi-onizleme",
  location: "Mühendislik Fakültesi Konferans Salonu",
  startsAt: "2027-04-18T14:00:00.000Z",
  endsAt: "2027-04-18T17:00:00.000Z",
  capacity: 120,
  status: "ONGOING",
  committee: {
    id: "dev-committee",
    name: "Yazılım Geliştirme Komitesi",
  },
  _count: {
    registrations: 84,
  },
};

interface PreviewPreset {
  id: string;
  label: string;
  state: ScannerState;
  simulateScanLine?: boolean;
  result: CheckInResult | null;
}

const PREVIEW_PRESETS: PreviewPreset[] = [
  { id: "idle", label: "Kamera Kapalı", state: "IDLE", result: null },
  { id: "ready", label: "Kamera Hazır", state: "CAMERA_READY", result: null },
  {
    id: "scanning",
    label: "Tarama (Çizgi)",
    state: "SCANNING",
    simulateScanLine: true,
    result: null,
  },
  { id: "processing", label: "Doğrulanıyor", state: "PROCESSING", result: null },
  {
    id: "success",
    label: "Başarılı Giriş",
    state: "SUCCESS",
    result: {
      ok: true,
      outcome: "SUCCESS",
      message: "Katılım başarıyla doğrulandı.",
      isMockData: true,
      data: {
        alreadyCheckedIn: false,
        status: "ATTENDED",
        checkedInAt: "2027-04-18T13:52:00.000Z",
        attendee: {
          id: "preview-user-1",
          fullName: "Örnek Katılımcı (Sentetik)",
          email: "or***@example.invalid",
          department: "Bilgisayar Programcılığı",
          studentNumber: null,
        },
      },
    },
  },
  {
    id: "duplicate",
    label: "Mükerrer Bilet",
    state: "ALREADY_CHECKED_IN",
    result: {
      ok: true,
      outcome: "ALREADY_CHECKED_IN",
      message: "Katılımcı daha önce check-in yapmış.",
      isMockData: true,
      data: {
        alreadyCheckedIn: true,
        status: "ATTENDED",
        checkedInAt: "2027-04-18T13:40:00.000Z",
        attendee: {
          id: "preview-user-2",
          fullName: "Örnek Katılımcı (Tekrar)",
          email: "or***@example.invalid",
          department: "Yazılım Mühendisliği",
          studentNumber: null,
        },
      },
    },
  },
  {
    id: "invalid",
    label: "Geçersiz Bilet",
    state: "INVALID_TICKET",
    result: {
      ok: false,
      outcome: "INVALID_TICKET",
      message: "Geçersiz QR bilet kodu.",
      isMockData: true,
    },
  },
  {
    id: "wrong",
    label: "Farklı Etkinlik",
    state: "WRONG_EVENT",
    result: {
      ok: false,
      outcome: "WRONG_EVENT",
      message: "Bu QR bilet seçili etkinliğe ait değildir.",
      isMockData: true,
    },
  },
  {
    id: "cancelled",
    label: "İptal Edilmiş Kayıt",
    state: "CANCELLED_REGISTRATION",
    result: {
      ok: false,
      outcome: "CANCELLED_REGISTRATION",
      message: "Bu etkinlik kaydı iptal edilmiştir.",
      isMockData: true,
    },
  },
  {
    id: "denied",
    label: "Kamera İzni Reddedildi",
    state: "PERMISSION_DENIED",
    result: null,
  },
  {
    id: "camera-error",
    label: "Kamera Hatası",
    state: "CAMERA_ERROR",
    result: null,
  },
  {
    id: "session-expired",
    label: "Oturum Süresi Doldu",
    state: "UNAUTHORIZED",
    result: {
      ok: false,
      outcome: "UNAUTHORIZED",
      message: "Oturum süresi doldu. Lütfen tekrar giriş yapın.",
      isMockData: true,
    },
  },
  {
    id: "insufficient-permission",
    label: "Yetkisiz İşlem",
    state: "UNAUTHORIZED",
    result: {
      ok: false,
      outcome: "UNAUTHORIZED",
      message: "Bu etkinlik için QR doğrulama yetkiniz bulunmuyor.",
      isMockData: true,
    },
  },
  {
    id: "network",
    label: "Bağlantı Belirsiz",
    state: "NETWORK_ERROR",
    result: {
      ok: false,
      outcome: "NETWORK_ERROR",
      message: "Bağlantı kesilmiş olabilir. Katılım durumunu kontrol etmek için bileti yeniden okutun.",
      isMockData: true,
    },
  },
];

const SYNTHETIC_MIXED_STATS: CheckInSessionStats = {
  sessionStartedAt: "2027-04-18T12:15:00.000Z",
  totalVerificationAttempts: 17,
  successfulCheckIns: 10,
  duplicateCheckIns: 3,
  invalidTickets: 2,
  wrongEventTickets: 1,
  cancelledRegistrations: 0,
  uncertainNetworkResults: 1,
  cameraAttempts: 12,
  manualAttempts: 5,
  lastSuccessfulCheckInAt: "2027-04-18T13:52:00.000Z",
  recentActivity: [
    {
      id: "prev-1",
      outcome: "SUCCESS",
      label: "Giriş onaylandı",
      source: "CAMERA",
      timestamp: "2027-04-18T13:52:00.000Z",
    },
    {
      id: "prev-2",
      outcome: "ALREADY_CHECKED_IN",
      label: "Daha önce kullanılmış bilet",
      source: "MANUAL",
      timestamp: "2027-04-18T13:50:12.000Z",
    },
    {
      id: "prev-3",
      outcome: "WRONG_EVENT",
      label: "Yanlış etkinlik bileti",
      source: "CAMERA",
      timestamp: "2027-04-18T13:48:40.000Z",
    },
    {
      id: "prev-4",
      outcome: "NETWORK_ERROR",
      label: "Sonuç doğrulanamadı",
      source: "MANUAL",
      timestamp: "2027-04-18T13:46:15.000Z",
    },
    {
      id: "prev-5",
      outcome: "INVALID_TICKET",
      label: "Geçersiz bilet",
      source: "CAMERA",
      timestamp: "2027-04-18T13:44:05.000Z",
    },
  ],
};

export function DevQrScannerPreview() {
  const [selectedId, setSelectedId] = useState<string>("scanning");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [layoutMode, setLayoutMode] = useState<"desktop" | "mobile">("desktop");
  const [analyticsScenario, setAnalyticsScenario] = useState<
    "empty" | "mixed"
  >("mixed");
  const [replayKey, setReplayKey] = useState(0);

  const activePreset =
    PREVIEW_PRESETS.find((p) => p.id === selectedId) ?? PREVIEW_PRESETS[0];

  const handlePreviewManualSubmit = (code: string) => {
    if (code.includes("ALREADY")) {
      setSelectedId("duplicate");
    } else if (code.includes("CANCEL")) {
      setSelectedId("cancelled");
    } else if (code.includes("INVALID")) {
      setSelectedId("invalid");
    } else {
      setSelectedId("success");
    }
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-[#050A13] p-4 text-[#F5F9FF] sm:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div
          role="note"
          className="rounded-[14px] border border-[#F59E0B]/45 bg-[#F59E0B]/10 px-4 py-3 text-center font-mono text-xs font-semibold tracking-wider text-[#FCD34D]"
        >
          TASARIM ÖNİZLEMESİ — GERÇEK İŞLEM YAPILMAZ
        </div>

        <div className="space-y-3 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-3">
          <div className="flex flex-wrap gap-2">
            {PREVIEW_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSelectedId(preset.id);
                  setReplayKey((k) => k + 1);
                }}
                className={`min-h-[40px] rounded-[10px] border px-3 py-1.5 text-xs font-medium transition-colors duration-120 ${
                  preset.id === activePreset.id
                    ? "border-[#2DD4BF] bg-[#2DD4BF]/15 text-[#2DD4BF]"
                    : "border-[#1B2B43] bg-[#081321] text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#1B2B43] pt-3">
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="min-h-[38px] rounded-[10px] border border-[#2878FF]/50 bg-[#2878FF]/15 px-3 py-1.5 text-xs font-semibold text-[#93C5FD] hover:bg-[#2878FF]/25"
            >
              Animasyonu Tekrar Oynat
            </button>
            <button
              type="button"
              onClick={() => setReducedMotion((prev) => !prev)}
              aria-pressed={reducedMotion}
              className={`min-h-[38px] rounded-[10px] border px-3 py-1.5 text-xs font-semibold ${
                reducedMotion
                  ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#FCD34D]"
                  : "border-[#1B2B43] bg-[#081321] text-[#A8B8CD]"
              }`}
            >
              Azaltılmış Hareket: {reducedMotion ? "Açık" : "Kapalı"}
            </button>
            <button
              type="button"
              onClick={() =>
                setLayoutMode((prev) => (prev === "desktop" ? "mobile" : "desktop"))
              }
              className="min-h-[38px] rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-1.5 text-xs font-semibold text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
            >
              Görünüm: {layoutMode === "desktop" ? "Masaüstü" : "Mobil (390px)"}
            </button>
            <button
              type="button"
              onClick={() =>
                setAnalyticsScenario((prev) =>
                  prev === "mixed" ? "empty" : "mixed",
                )
              }
              className="min-h-[38px] rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] hover:border-[#2DD4BF]/50"
            >
              Oturum Verisi:{" "}
              {analyticsScenario === "mixed" ? "Karışık (17 İşlem)" : "Boş Oturum"}
            </button>
          </div>
        </div>

        <div className={layoutMode === "mobile" ? "mx-auto max-w-[390px]" : ""}>
          <CheckInWorkspace
            key={`${activePreset.id}-${replayKey}`}
            event={SYNTHETIC_EVENT}
            scannerState={activePreset.state}
            showSimulatedScanLine={activePreset.simulateScanLine}
            result={activePreset.result}
            backHref="/admin/checkin"
            reducedMotion={reducedMotion}
            previewStats={
              analyticsScenario === "mixed"
                ? SYNTHETIC_MIXED_STATS
                : INITIAL_SESSION_STATS
            }
            onResetPreview={() => setSelectedId("scanning")}
            onPreviewManualSubmit={handlePreviewManualSubmit}
            onResetPreviewStats={() => setAnalyticsScenario("empty")}
          />
        </div>
      </div>
    </div>
  );
}
