interface MembershipStatusBadgeProps {
  status: string | null | undefined;
}

interface StatusStyle {
  label: string;
  classes: string;
  dotClass: string;
  description: string;
}

const STATUS_MAP: Record<string, StatusStyle> = {
  ACTIVE: {
    label: "Aktif Üye",
    classes: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    dotClass: "bg-emerald-400",
    description: "Topluluk üyeliğiniz aktif ve etkinlik kayıtlarına açıktır.",
  },
  APPROVED: {
    label: "Onaylı Üye",
    classes: "border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)]",
    dotClass: "bg-[var(--accent-cyan)]",
    description: "Üyelik başvurunuz onaylanmıştır.",
  },
  ACTIVATION_PENDING: {
    label: "Aktivasyon Bekliyor",
    classes: "border-amber-500/40 bg-amber-500/15 text-amber-200",
    dotClass: "bg-amber-400",
    description: "Hesap aktivasyon bağlantısını tamamlamanız gerekiyor.",
  },
  PENDING: {
    label: "Onay Bekliyor",
    classes: "border-amber-500/40 bg-amber-500/15 text-amber-200",
    dotClass: "bg-amber-400",
    description: "Üyelik başvurunuz yönetim kurulu incelemesindedir.",
  },
  SUSPENDED: {
    label: "Askıya Alındı",
    classes: "border-orange-500/40 bg-orange-500/15 text-orange-200",
    dotClass: "bg-orange-400",
    description: "Üyeliğiniz geçici olarak askıya alınmıştır.",
  },
  REVOKED: {
    label: "İptal Edildi",
    classes: "border-red-500/40 bg-red-500/15 text-red-200",
    dotClass: "bg-red-400",
    description: "Üyelik kaydınız sonlandırılmıştır.",
  },
};

export function resolveMembershipStatusMeta(
  status: string | null | undefined,
): StatusStyle {
  const key = typeof status === "string" ? status.trim().toUpperCase() : "";
  return (
    STATUS_MAP[key] ?? {
      label: "Üyelik Kaydı Yok",
      classes:
        "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]",
      dotClass: "bg-[var(--text-muted)]",
      description:
        "Topluluk üyelik başvurusu yaparak etkinliklere ve komitelere katılabilirsiniz.",
    }
  );
}

export function MembershipStatusBadge({ status }: MembershipStatusBadgeProps) {
  const meta = resolveMembershipStatusMeta(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.classes}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
      />
      {meta.label}
    </span>
  );
}
