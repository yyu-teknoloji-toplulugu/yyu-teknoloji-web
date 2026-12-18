"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useMemberAuth } from "@/components/auth/member-auth-provider";
import { resolveSafeMemberReturnTo } from "@/lib/auth/safe-redirect";

function MemberLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = resolveSafeMemberReturnTo(searchParams.get("returnTo"));

  const { session, isLoading, login } = useMemberAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && session) {
      router.replace(returnTo);
    }
  }, [isLoading, session, router, returnTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError("Lütfen e-posta adresinizi ve parolanızı girin.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await login({ email: trimmedEmail, password });
      router.push(returnTo);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Giriş yapılamadı. Bilgilerinizi kontrol edip tekrar deneyin.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-md items-center px-4 py-16">
      <section className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/95 p-6 shadow-2xl sm:p-8">
        <div className="space-y-2 text-center">
          <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1 font-mono text-[11px] text-[var(--accent-mint)]">
            VAN YYÜ TEKNOLOJİ TOPLULUĞU
          </span>
          <h1 className="font-[var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Üye Girişi
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Etkinliklere katılmak ve QR biletlerinizi görüntülemek için giriş
            yapın.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="member-login-email"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              E-posta
            </label>
            <input
              id="member-login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@yyu.edu.tr"
              className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="member-login-password"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Parola
              </label>
              <Link
                href="/sifremi-unuttum"
                className="text-xs font-medium text-[var(--accent-cyan)] hover:underline"
              >
                Parolamı unuttum
              </Link>
            </div>
            <div className="relative mt-1.5">
              <input
                id="member-login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] pl-3.5 pr-20 text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Parolayı gizle" : "Parolayı göster"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                {showPassword ? "Gizle" : "Göster"}
              </button>
            </div>
          </div>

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
            className="w-full min-h-[44px] rounded-xl bg-[var(--accent-blue)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Giriş yapılıyor..." : "Giriş Yap"}
          </button>
        </form>

        <div className="mt-6 space-y-4 border-t border-[var(--border-subtle)] pt-5 text-center text-xs text-[var(--text-secondary)]">
          <div>
            <p>Aktivasyon e-postasını almadınız mı?</p>
            <Link
              href="/hesap-aktivasyonu?mode=resend"
              className="mt-1 inline-flex font-semibold text-[var(--accent-cyan)] hover:underline"
            >
              Hesap aktivasyon bağlantısını yeniden gönder
            </Link>
          </div>
          <div>
            <p>Henüz üye değil misiniz?</p>
            <Link
              href="/basvuru"
              className="mt-1 inline-flex font-semibold text-[var(--accent-mint)] hover:underline"
            >
              Topluluğa Katıl →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function MemberLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-md items-center px-4 py-16">
          <div className="h-96 w-full animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]" />
        </main>
      }
    >
      <MemberLoginContent />
    </Suspense>
  );
}
