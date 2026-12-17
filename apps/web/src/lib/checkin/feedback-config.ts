import type { CheckInResult, ScannerState } from "@/types/checkin-admin";

export type FeedbackIconKind =
  | "processing"
  | "success"
  | "duplicate"
  | "invalid"
  | "wrong-event"
  | "cancelled"
  | "network"
  | "auth-expired"
  | "unauthorized"
  | "camera-error"
  | "permission-denied";

export interface FeedbackConfig {
  state: ScannerState;
  title: string;
  description: string;
  accentColor: string;
  secondaryAccentColor?: string;
  badgeLabel?: string;
  badgeClass: string;
  surfaceClass: string;
  titleClass: string;
  actionLabel?: string;
  secondaryActionLabel?: string;
  iconKind: FeedbackIconKind;
  ariaLive: "polite" | "assertive";
  isAuthExpired?: boolean;
}

const DEFAULT_CONFIGS: Record<
  | "PROCESSING"
  | "SUCCESS"
  | "ALREADY_CHECKED_IN"
  | "INVALID_TICKET"
  | "WRONG_EVENT"
  | "CANCELLED_REGISTRATION"
  | "NETWORK_ERROR"
  | "VALIDATION_ERROR"
  | "CAMERA_ERROR"
  | "PERMISSION_DENIED",
  FeedbackConfig
> = {
  PROCESSING: {
    state: "PROCESSING",
    title: "Bilet doğrulanıyor...",
    description: "Lütfen kısa bir süre bekleyin.",
    accentColor: "#2878FF",
    secondaryAccentColor: "#22D3EE",
    badgeLabel: "Doğrulanıyor",
    badgeClass: "border-[#2878FF]/45 bg-[#2878FF]/15 text-[#93C5FD]",
    surfaceClass: "border-[#2878FF]/45 bg-[#081321]/95",
    titleClass: "text-[#F5F9FF]",
    iconKind: "processing",
    ariaLive: "polite",
  },
  SUCCESS: {
    state: "SUCCESS",
    title: "Giriş Onaylandı",
    description: "Katılım kaydı başarıyla oluşturuldu.",
    accentColor: "#22C55E",
    secondaryAccentColor: "#2DD4BF",
    badgeLabel: "Onaylandı",
    badgeClass: "border-[#22C55E]/45 bg-[#22C55E]/15 text-[#4ADE80]",
    surfaceClass: "border-[#22C55E]/45 bg-[#071915]/95",
    titleClass: "text-[#4ADE80]",
    actionLabel: "Sonraki Bileti Tara",
    iconKind: "success",
    ariaLive: "polite",
  },
  ALREADY_CHECKED_IN: {
    state: "ALREADY_CHECKED_IN",
    title: "Bu Bilet Daha Önce Kullanılmış",
    description: "Bu katılımcının yoklaması daha önce alınmıştır.",
    accentColor: "#F59E0B",
    badgeLabel: "Daha Önce Alındı",
    badgeClass: "border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#FCD34D]",
    surfaceClass: "border-[#F59E0B]/45 bg-[#1B1407]/95",
    titleClass: "text-[#FCD34D]",
    actionLabel: "Sonraki Bileti Tara",
    iconKind: "duplicate",
    ariaLive: "polite",
  },
  INVALID_TICKET: {
    state: "INVALID_TICKET",
    title: "Geçersiz Bilet",
    description: "Bu QR koduna ait geçerli bir etkinlik kaydı bulunamadı.",
    accentColor: "#EF4444",
    badgeLabel: "Geçersiz",
    badgeClass: "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#FCA5A5]",
    surfaceClass: "border-[#EF4444]/45 bg-[#1C0B0E]/95",
    titleClass: "text-[#FCA5A5]",
    actionLabel: "Tekrar Tara",
    iconKind: "invalid",
    ariaLive: "assertive",
  },
  WRONG_EVENT: {
    state: "WRONG_EVENT",
    title: "Yanlış Etkinlik Bileti",
    description: "Bu bilet seçili etkinliğe ait değildir.",
    accentColor: "#F97316",
    badgeLabel: "Farklı Etkinlik",
    badgeClass: "border-[#F97316]/45 bg-[#F97316]/15 text-[#FDBA74]",
    surfaceClass: "border-[#F97316]/45 bg-[#1E1108]/95",
    titleClass: "text-[#FDBA74]",
    actionLabel: "Tekrar Tara",
    secondaryActionLabel: "Etkinliği Değiştir",
    iconKind: "wrong-event",
    ariaLive: "assertive",
  },
  CANCELLED_REGISTRATION: {
    state: "CANCELLED_REGISTRATION",
    title: "Kayıt İptal Edilmiş",
    description: "Bu etkinliğe ait katılımcı kaydı iptal edilmiştir.",
    accentColor: "#EF4444",
    badgeLabel: "İptal Edildi",
    badgeClass: "border-[#EF4444]/40 bg-[#EF4444]/12 text-[#FCA5A5]",
    surfaceClass: "border-[#EF4444]/40 bg-[#180C10]/95",
    titleClass: "text-[#FCA5A5]",
    actionLabel: "Sonraki Bileti Tara",
    iconKind: "cancelled",
    ariaLive: "assertive",
  },
  NETWORK_ERROR: {
    state: "NETWORK_ERROR",
    title: "İşlem Sonucu Doğrulanamadı",
    description:
      "Bağlantı kesilmiş olabilir. Katılım durumunu kontrol etmek için bileti yeniden okutun.",
    accentColor: "#94A3B8",
    badgeLabel: "Belirsiz",
    badgeClass: "border-[#94A3B8]/45 bg-[#94A3B8]/15 text-[#CBD5E1]",
    surfaceClass: "border-[#475569]/60 bg-[#0D1626]/95",
    titleClass: "text-[#E2E8F0]",
    actionLabel: "Tekrar Tara",
    iconKind: "network",
    ariaLive: "assertive",
  },
  VALIDATION_ERROR: {
    state: "VALIDATION_ERROR",
    title: "Doğrulama Hatası",
    description: "Okutulan QR kod yapısı veya istek verisi doğrulanamadı.",
    accentColor: "#EF4444",
    badgeLabel: "Doğrulama Hatası",
    badgeClass: "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#FCA5A5]",
    surfaceClass: "border-[#EF4444]/45 bg-[#1C0B0E]/95",
    titleClass: "text-[#FCA5A5]",
    actionLabel: "Tekrar Tara",
    iconKind: "invalid",
    ariaLive: "assertive",
  },
  CAMERA_ERROR: {
    state: "CAMERA_ERROR",
    title: "Kamera Başlatılamadı",
    description:
      "Kamera erişimi sağlanamadı. Lütfen cihaz ve tarayıcı ayarlarını kontrol edin.",
    accentColor: "#EF4444",
    badgeLabel: "Donanım Hatası",
    badgeClass: "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#FCA5A5]",
    surfaceClass: "border-[#EF4444]/45 bg-[#0D192B]/95",
    titleClass: "text-[#FCA5A5]",
    actionLabel: "Tekrar Dene",
    iconKind: "camera-error",
    ariaLive: "assertive",
  },
  PERMISSION_DENIED: {
    state: "PERMISSION_DENIED",
    title: "Kamera İzni Verilmedi",
    description:
      "Kamera erişimi reddedildi. Tarayıcı izin ayarlarından kamera erişimine izin verin.",
    accentColor: "#EF4444",
    badgeLabel: "İzin Gerekli",
    badgeClass: "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#FCA5A5]",
    surfaceClass: "border-[#EF4444]/45 bg-[#0D192B]/95",
    titleClass: "text-[#FCA5A5]",
    actionLabel: "Tekrar Dene",
    iconKind: "permission-denied",
    ariaLive: "assertive",
  },
};

export function isSessionExpiredMessage(message?: string | null): boolean {
  if (!message) return false;
  const lower = message.toLocaleLowerCase("tr-TR");
  return (
    lower.includes("oturum") ||
    lower.includes("süre") ||
    lower.includes("401")
  );
}

export function getFeedbackConfig(
  state: ScannerState,
  result?: CheckInResult | null,
): FeedbackConfig | null {
  if (state === "UNAUTHORIZED") {
    const expired = isSessionExpiredMessage(result?.message);
    if (expired) {
      return {
        state: "UNAUTHORIZED",
        title: "Oturum Süresi Doldu",
        description:
          "Tarama işlemine devam etmek için tekrar giriş yapmanız gerekiyor.",
        accentColor: "#EF4444",
        badgeLabel: "Oturum Sona Erdi",
        badgeClass: "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#FCA5A5]",
        surfaceClass: "border-[#EF4444]/45 bg-[#1C0B0E]/95",
        titleClass: "text-[#FCA5A5]",
        actionLabel: "Tekrar Giriş Yap",
        iconKind: "auth-expired",
        ariaLive: "assertive",
        isAuthExpired: true,
      };
    }

    return {
      state: "UNAUTHORIZED",
      title: "Yetkisiz İşlem",
      description: "Bu etkinlik için QR doğrulama yetkiniz bulunmuyor.",
      accentColor: "#EF4444",
      badgeLabel: "Yetkisiz",
      badgeClass: "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#FCA5A5]",
      surfaceClass: "border-[#EF4444]/45 bg-[#1C0B0E]/95",
      titleClass: "text-[#FCA5A5]",
      iconKind: "unauthorized",
      ariaLive: "assertive",
      isAuthExpired: false,
    };
  }

  if (state in DEFAULT_CONFIGS) {
    return DEFAULT_CONFIGS[state as keyof typeof DEFAULT_CONFIGS];
  }

  return null;
}
