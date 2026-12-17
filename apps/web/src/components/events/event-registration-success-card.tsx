import Link from "next/link";

export function EventRegistrationSuccessCard() {
  return (
    <div
      role="status"
      className="space-y-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-center transition-all duration-350 motion-reduce:transition-none"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/20 shadow-[0_0_24px_rgba(45,212,191,0.28)]">
        <svg
          className="h-7 w-7 text-[var(--accent-mint)]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>

      <div className="space-y-1.5">
        <h3 className="font-[var(--font-heading)] text-base font-bold text-emerald-200">
          Etkinlik Kaydınız Tamamlandı!
        </h3>
        <p className="text-xs leading-relaxed text-emerald-200/85">
          Etkinliğe giriş yaparken kişisel QR biletinizi görevliye
          gösterebilirsiniz.
        </p>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <Link
          href="/biletlerim"
          className="flex w-full min-h-[44px] items-center justify-center rounded-xl bg-[var(--accent-blue)] px-4 text-xs font-semibold text-white transition hover:brightness-110"
        >
          Biletlerime Git
        </Link>
        <Link
          href="/etkinlikler"
          className="flex w-full min-h-[42px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)]"
        >
          Etkinliklere Dön
        </Link>
      </div>
    </div>
  );
}
