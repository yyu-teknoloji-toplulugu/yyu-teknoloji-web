"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  AccessiblePasswordInput,
  evaluatePasswordStrength,
  PasswordStrengthChecklist,
} from "@/components/auth/password-strength-field";
import { CommunityLogo } from "@/components/ui/community-logo";
import {
  completeAccountActivation,
  resendActivationEmail,
  verifyActivationToken,
  type ActivationVerifyResult,
} from "@/lib/api/membership-auth";

function AccountActivationContent() {
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const [token, setToken] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(true);
  const [verifyData, setVerifyData] = useState<ActivationVerifyResult | null>(
    null,
  );
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activated, setActivated] = useState(false);

  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const handledTokenRef = useRef(false);

  useEffect(() => {
    if (handledTokenRef.current) return;
    const raw = searchParams.get("token");
    if (!raw || modeParam === "resend") {
      setVerifying(false);
      if (!raw && modeParam !== "resend") {
        setVerifyError("Geçerli bir aktivasyon bağlantısı bulunamadı.");
      }
      return;
    }

    handledTokenRef.current = true;
    setToken(raw);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/hesap-aktivasyonu");
    }

    setVerifying(true);
    setVerifyError(null);

    verifyActivationToken(raw)
      .then((res) => {
        setVerifyData(res);
      })
      .catch((err) => {
        setVerifyError(
          err instanceof Error
            ? err.message
            : "Aktivasyon bağlantısı doğrulanamadı.",
        );
      })
      .finally(() => {
        setVerifying(false);
      });
  }, [searchParams, modeParam]);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !verifyData || submitting) return;

    setSubmitError(null);

    if (verifyData.existingAccount) {
      if (!currentPassword) {
        setSubmitError(
          "Mevcut hesabınızı doğrulamak için parolanızı girmelisiniz.",
        );
        return;
      }
    } else {
      const strength = evaluatePasswordStrength(password);
      if (!strength.isValid) {
        setSubmitError("Parolanız güvenlik gereksinimlerini karşılamıyor.");
        return;
      }
      if (password !== confirmPassword) {
        setSubmitError("Parola ve parola tekrarı birbiriyle eşleşmiyor.");
        return;
      }
    }

    setSubmitting(true);
    try {
      await completeAccountActivation({
        token,
        ...(verifyData.existingAccount
          ? { currentPassword }
          : { password }),
      });
      setActivated(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Hesap etkinleştirme tamamlanamadı.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resending || !resendEmail.trim()) return;
    setResending(true);
    setResendMessage(null);
    try {
      const res = await resendActivationEmail(resendEmail.trim().toLowerCase());
      setResendMessage(res.message);
    } catch (err) {
      setResendMessage(
        err instanceof Error
          ? err.message
          : "Bağlantı şu anda yeniden gönderilemedi.",
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-lg items-center px-4 py-14">
      <section className="w-full rounded-2xl border border-[#28364C] bg-[#0C182B]/95 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center space-y-3">
          <CommunityLogo size="sm" />
          <span className="inline-flex items-center rounded-full border border-[#28364C] bg-[#060E1C] px-3 py-1 font-mono text-[11px] text-[#68F4CE]">
            VAN YYÜ TEKNOLOJİ TOPLULUĞU
          </span>
          <h1 className="font-[var(--font-heading)] text-2xl font-bold tracking-tight text-[#F5F8FF]">
            Hesap Aktivasyonu
          </h1>
        </div>

        {verifying ? (
          <div className="mt-6 space-y-3 animate-pulse">
            <div className="h-14 rounded-xl bg-[#13233D]" />
            <div className="h-11 rounded-xl bg-[#13233D]" />
            <div className="h-11 rounded-xl bg-[#13233D]" />
          </div>
        ) : activated ? (
          <div className="mt-6 space-y-5 text-center">
            <div
              role="status"
              className="rounded-xl border border-[#68F4CE]/40 bg-[#68F4CE]/10 p-4 text-sm text-[#68F4CE]"
            >
              Hesabınız başarıyla etkinleştirildi.
            </div>
            <p className="text-sm text-[#B2C2D6]">
              Artık üye girişi yaparak topluluk etkinliklerine katılabilir ve
              dijital QR biletlerinizi oluşturabilirsiniz.
            </p>
            <Link
              href="/giris"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#68F4CE] px-5 text-sm font-bold text-[#060E1C] transition hover:brightness-110"
            >
              Giriş Yap
            </Link>
          </div>
        ) : verifyData && token ? (
          <form
            onSubmit={(e) => void handleComplete(e)}
            className="mt-6 space-y-4"
          >
            <div className="rounded-xl border border-[#28364C] bg-[#060E1C]/80 p-4 text-sm">
              <p className="font-semibold text-[#F5F8FF]">
                Hoş geldiniz, {verifyData.fullName}
              </p>
              <p className="mt-1 text-xs text-[#B2C2D6]">
                {verifyData.emailMasked}
                {verifyData.department ? ` • ${verifyData.department}` : ""}
              </p>
            </div>

            {verifyData.existingAccount ? (
              <>
                <p className="text-xs leading-relaxed text-[#B2C2D6]">
                  Bu e-posta adresine bağlı mevcut bir hesabınız bulunuyor.
                  Topluluk üyeliğinizi hesabınıza bağlamak için mevcut
                  parolanızı doğrulayın.
                </p>
                <AccessiblePasswordInput
                  id="activation-current-password"
                  label="Mevcut Parolanız"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  autoComplete="current-password"
                />
              </>
            ) : (
              <>
                <AccessiblePasswordInput
                  id="activation-new-password"
                  label="Yeni Parola"
                  value={password}
                  onChange={setPassword}
                />
                <AccessiblePasswordInput
                  id="activation-confirm-password"
                  label="Yeni Parola Tekrar"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                />
                <PasswordStrengthChecklist password={password} />
              </>
            )}

            {submitError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
              >
                {submitError}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#68F4CE] px-5 text-sm font-bold text-[#060E1C] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Etkinleştiriliyor..." : "Hesabımı Etkinleştir"}
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-5">
            {verifyError ? (
              <div
                role="alert"
                className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200"
              >
                {verifyError}
              </div>
            ) : null}

            <form
              onSubmit={(e) => void handleResend(e)}
              className="space-y-3 rounded-xl border border-[#28364C] bg-[#060E1C]/60 p-4"
            >
              <h2 className="text-sm font-semibold text-[#F5F8FF]">
                Yeni Aktivasyon Bağlantısı Talep Et
              </h2>
              <p className="text-xs text-[#B2C2D6]">
                Başvurunuz onaylandıysa ve bağlantınızın süresi dolduysa e-posta
                adresinizi girerek yeni bağlantı isteyebilirsiniz.
              </p>
              <div>
                <label
                  htmlFor="resend-activation-email"
                  className="block text-xs font-medium text-[#B2C2D6]"
                >
                  Başvuru E-posta Adresi
                </label>
                <input
                  id="resend-activation-email"
                  type="email"
                  required
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="ornek@yyu.edu.tr"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[#28364C] bg-[#060E1C] px-3.5 text-base sm:text-sm text-[#F5F8FF] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              {resendMessage ? (
                <div
                  role="status"
                  className="rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-3.5 py-2.5 text-xs text-[#F5F8FF]"
                >
                  {resendMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={resending}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#38BDF8] px-4 text-xs font-bold text-[#060E1C] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resending
                  ? "Gönderiliyor..."
                  : "Aktivasyon Bağlantısını Yeniden Gönder"}
              </button>
            </form>

            <div className="text-center text-xs text-[#B2C2D6]">
              <Link
                href="/giris"
                className="text-[#68F4CE] underline-offset-4 hover:underline"
              >
                Üye girişine dön
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default function AccountActivationPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-lg items-center px-4 py-14">
          <div className="h-72 w-full animate-pulse rounded-2xl border border-[#28364C] bg-[#0C182B]" />
        </main>
      }
    >
      <AccountActivationContent />
    </Suspense>
  );
}
