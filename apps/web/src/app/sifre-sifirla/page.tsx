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
import { confirmPasswordReset } from "@/lib/api/membership-auth";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const handledTokenRef = useRef(false);

  useEffect(() => {
    if (handledTokenRef.current) return;
    const raw = searchParams.get("token");
    if (raw) {
      handledTokenRef.current = true;
      setToken(raw);
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", "/sifre-sifirla");
      }
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || submitting) return;

    const strength = evaluatePasswordStrength(newPassword);
    if (!strength.isValid) {
      setError("Yeni parolanız güvenlik gereksinimlerini karşılamıyor.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Parola ve parola tekrarı eşleşmiyor.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await confirmPasswordReset({ token, newPassword });
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Parola sıfırlama tamamlanamadı.",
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
            PAROLA SIFIRLAMA
          </span>
          <h1 className="font-[var(--font-heading)] text-2xl font-bold tracking-tight text-[#F5F8FF]">
            Yeni Parola Belirle
          </h1>
        </div>

        {done ? (
          <div className="mt-6 space-y-5 text-center">
            <div
              role="status"
              className="rounded-xl border border-[#68F4CE]/40 bg-[#68F4CE]/10 p-4 text-sm text-[#68F4CE]"
            >
              Parolanız başarıyla güncellendi. Önceki oturumlarınız güvenlik
              amacıyla sonlandırıldı.
            </div>
            <Link
              href="/giris"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#68F4CE] px-5 text-sm font-bold text-[#060E1C] transition hover:brightness-110"
            >
              Üye Girişine Git
            </Link>
          </div>
        ) : !token ? (
          <div className="mt-6 space-y-4 text-center">
            <div
              role="alert"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200"
            >
              Geçerli bir parola sıfırlama bağlantısı bulunamadı.
            </div>
            <Link
              href="/sifremi-unuttum"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#38BDF8] px-4 text-xs font-bold text-[#060E1C]"
            >
              Yeni Sıfırlama Bağlantısı İste
            </Link>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
            <AccessiblePasswordInput
              id="reset-new-password"
              label="Yeni Parola"
              value={newPassword}
              onChange={setNewPassword}
            />
            <AccessiblePasswordInput
              id="reset-confirm-password"
              label="Yeni Parola Tekrar"
              value={confirmPassword}
              onChange={setConfirmPassword}
            />
            <PasswordStrengthChecklist password={newPassword} />

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#68F4CE] px-5 text-sm font-bold text-[#060E1C] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Güncelleniyor..." : "Parolamı Güncelle"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-md items-center px-4 py-14">
          <div className="h-64 w-full animate-pulse rounded-2xl border border-[#28364C] bg-[#0C182B]" />
        </main>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
