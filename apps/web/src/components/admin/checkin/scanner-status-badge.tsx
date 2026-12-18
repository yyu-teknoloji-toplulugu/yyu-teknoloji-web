import type { ScannerState } from "@/types/checkin-admin";

interface StatusConfig {
  label: string;
  classes: string;
  dotClass: string;
}

const SCANNER_STATUS_MAP: Record<ScannerState, StatusConfig> = {
  IDLE: {
    label: "Kamera Kapalı",
    classes: "border-[#304968]/70 bg-[#081321] text-[#A8B8CD]",
    dotClass: "bg-[#64748B]",
  },
  REQUESTING_PERMISSION: {
    label: "Kamera İzni Bekleniyor",
    classes: "border-[#2878FF]/40 bg-[#2878FF]/10 text-[#93C5FD]",
    dotClass: "bg-[#2878FF]",
  },
  CAMERA_READY: {
    label: "Kamera Hazır",
    classes: "border-[#2DD4BF]/40 bg-[#2DD4BF]/10 text-[#2DD4BF]",
    dotClass: "bg-[#2DD4BF]",
  },
  SCANNING: {
    label: "QR Kod Bekleniyor",
    classes: "border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#22D3EE]",
    dotClass: "bg-[#22D3EE]",
  },
  QR_DETECTED: {
    label: "QR Kod Okundu",
    classes: "border-[#2DD4BF]/60 bg-[#2DD4BF]/20 text-[#2DD4BF]",
    dotClass: "bg-[#2DD4BF]",
  },
  PROCESSING: {
    label: "Bilet Doğrulanıyor",
    classes: "border-[#2878FF]/50 bg-[#2878FF]/15 text-[#60A5FA]",
    dotClass: "bg-[#2878FF]",
  },
  SUCCESS: {
    label: "Giriş Onaylandı",
    classes: "border-[#22C55E]/50 bg-[#22C55E]/15 text-[#4ADE80]",
    dotClass: "bg-[#22C55E]",
  },
  ALREADY_CHECKED_IN: {
    label: "Daha Önce Kullanılmış",
    classes: "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FCD34D]",
    dotClass: "bg-[#F59E0B]",
  },
  INVALID_TICKET: {
    label: "Geçersiz Bilet",
    classes: "border-[#EF4444]/50 bg-[#EF4444]/15 text-[#FCA5A5]",
    dotClass: "bg-[#EF4444]",
  },
  WRONG_EVENT: {
    label: "Yanlış Etkinlik Bileti",
    classes: "border-[#F97316]/50 bg-[#F97316]/15 text-[#FDBA74]",
    dotClass: "bg-[#F97316]",
  },
  CANCELLED_REGISTRATION: {
    label: "Kayıt İptal Edilmiş",
    classes: "border-[#EF4444]/50 bg-[#EF4444]/15 text-[#FCA5A5]",
    dotClass: "bg-[#EF4444]",
  },
  CAMERA_ERROR: {
    label: "Kamera Hatası",
    classes: "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]",
    dotClass: "bg-[#EF4444]",
  },
  NETWORK_ERROR: {
    label: "Sonuç Doğrulanamadı",
    classes: "border-[#94A3B8]/40 bg-[#94A3B8]/10 text-[#CBD5E1]",
    dotClass: "bg-[#94A3B8]",
  },
  PERMISSION_DENIED: {
    label: "Kamera İzni Verilmedi",
    classes: "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]",
    dotClass: "bg-[#EF4444]",
  },
  UNAUTHORIZED: {
    label: "Yetki / Oturum Gerekli",
    classes: "border-[#EF4444]/45 bg-[#EF4444]/12 text-[#FCA5A5]",
    dotClass: "bg-[#EF4444]",
  },
  VALIDATION_ERROR: {
    label: "Doğrulama Hatası",
    classes: "border-[#EF4444]/45 bg-[#EF4444]/12 text-[#FCA5A5]",
    dotClass: "bg-[#EF4444]",
  },
  PAUSED: {
    label: "Tarama Duraklatıldı",
    classes: "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]",
    dotClass: "bg-[#F59E0B]",
  },
  STOPPED: {
    label: "Kamera Durduruldu",
    classes: "border-[#304968]/70 bg-[#081321] text-[#A8B8CD]",
    dotClass: "bg-[#64748B]",
  },
};

export function ScannerStatusBadge({ state }: { state: ScannerState }) {
  const cfg = SCANNER_STATUS_MAP[state];
  return (
    <span
      aria-label={`Tarayıcı durumu: ${cfg.label}`}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-180 ${cfg.classes}`}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${cfg.dotClass}`}
      />
      <span>{cfg.label}</span>
    </span>
  );
}
