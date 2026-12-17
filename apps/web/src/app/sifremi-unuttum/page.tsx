"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CommunityLogo } from "@/components/ui/community-logo";
import { requestPasswordReset } from "@/lib/api/membership-auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || cooldown > 0) return;
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await requestPasswordReset(trimmed);
      setStatusMessage(res.message);
      setCooldown(60);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "İstek şu anda gerçekleştirilemedi. Lütfen tekrar deneyin.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-md items-center px-4 py-14">
      <section className="w-full rounded-2xl border border-[#28364C] bg-[#0C182B]/95 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center space-y-3">
          <CommunityLogo size="sm" />
          <span className="inline-flex items-center rounded-full border border-[#28364C] bg-[#060E1C] px-3 py-1 font-mono text-[11px] text-[#38BDF8]">
            PAROLA KURTARMA
          </span>
          <h1 className="font-[var(--font-heading)] text-2xl font-bold tracking-tight text-[#F5F8FF]">
            Parolamı Unuttum
          </h1>
          <p className="text-sm leading-relaxed text-[#B2C2D6]">
            Kayıtlı e-posta adresinizi girin. Tek kullanımlık sıfırlama
            bağlantısı gönderilecektir.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="forgot-password-email"
              className="block text-xs font-medium text-[#B2C2D6]"
            >
              E-posta
            </label>
            <input
              id="forgot-password-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@yyu.edu.tr"
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[#28364C] bg-[#060E1C] px-3.5 text-base sm:text-sm text-[#F5F8FF] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          {statusMessage ? (
            <div
              role="status"
              className="rounded-xl border border-[#68F4CE]/40 bg-[#68F4CE]/10 px-3.5 py-3 text-xs leading-relaxed text-[#68F4CE]"
            >
              {statusMessage}
            </div>
          ) : null}

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
            >
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting || cooldown > 0}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#38BDF8] px-5 text-sm font-bold text-[#060E1C] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? "Gönderiliyor..."
              : cooldown > 0
                ? `Yeniden gönder (${cooldown} sn)`
                : "Sıfırlama Bağlantısı Gönder"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#B2C2D6]">
          <Link
            href="/giris"
            className="text-[#68F4CE] underline-offset-4 hover:underline"
          >
            Üye girişine dön
          </Link>
        </div>
      </section>
    </main>
  );
}
