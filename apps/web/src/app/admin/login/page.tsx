"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import {
  ChevronDownIcon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  WrenchIcon,
} from "@/components/admin/admin-icons";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { ROLE_LABELS } from "@/lib/admin/permissions";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/types/admin";

const DEMO_ROLES: { role: UserRole; hint: string }[] = [
  { role: "SUPER_ADMIN", hint: "Tüm CMS, başvuru ve denetim yetkileri" },
  { role: "BOARD_MEMBER", hint: "Yönetim kurulu tam içerik ve onay yetkisi" },
  { role: "EDITOR", hint: "Yalnızca kendi blog taslakları" },
  { role: "COMMITTEE_LEAD", hint: "Etkinlik, duyuru ve başvuru görüntüleme" },
  { role: "MEMBER", hint: "403 Yetkisiz Erişim testi" },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const {
    session,
    isReady,
    sessionExpired,
    isDemoAuthEnabled,
    loginWithEmail,
    loginDemo,
    clearSessionExpired,
  } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [devToolsOpen, setDevToolsOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<"email" | "password" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isReady && session) {
      router.replace("/admin");
    }
  }, [isReady, session, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setFieldError(null);
    clearSessionExpired();

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFieldError("email");
      setErrorMessage("E-posta adresi zorunludur.");
      return;
    }
    if (!trimmedEmail.includes("@")) {
      setFieldError("email");
      setErrorMessage("Geçerli bir e-posta adresi girin.");
      return;
    }
    if (!password) {
      setFieldError("password");
      setErrorMessage("Parola zorunludur.");
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithEmail({ email: trimmedEmail, password });
      router.replace("/admin");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Giriş yapılırken beklenmeyen bir hata oluştu.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = (role: UserRole) => {
    setErrorMessage(null);
    setFieldError(null);
    clearSessionExpired();
    try {
      loginDemo(role);
      router.replace("/admin");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Demo girişi başlatılamadı.",
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#050A13] text-[#F5F9FF] lg:grid lg:grid-cols-[1.12fr_0.88fr]">
      {/* Sol Panel — Kurumsal Marka Deneyimi (Masaüstü) */}
      <section
        aria-label="YYÜ Teknoloji Topluluğu kurumsal tanıtım"
        className="relative hidden overflow-hidden border-r border-[#1B2B43] bg-gradient-to-br from-[#050A13] via-[#081326] to-[#06182C] p-12 lg:flex lg:flex-col lg:justify-between xl:p-16"
      >
        <div aria-hidden="true" className="yyu-admin-grid pointer-events-none absolute inset-0 opacity-80" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#2878FF]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 right-8 h-80 w-80 rounded-full bg-[#22D3EE]/10 blur-3xl"
        />

        {/* Hafif statik devre & Van Gölü dalga çizgileri */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 500"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M40 110 H210 L250 150 H420"
            stroke="#2878FF"
            strokeOpacity="0.35"
            strokeWidth="1.25"
          />
          <circle cx="40" cy="110" r="3" fill="#22D3EE" fillOpacity="0.6" />
          <circle cx="420" cy="150" r="3" fill="#2878FF" fillOpacity="0.7" />
          <path
            d="M520 75 H670 L710 115 H775"
            stroke="#2DD4BF"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          <path
            d="M0 390 C180 350, 310 430, 500 385 C630 355, 720 400, 800 375"
            stroke="#22D3EE"
            strokeOpacity="0.24"
            strokeWidth="1.4"
          />
          <path
            d="M0 422 C200 385, 340 455, 530 412 C660 385, 740 428, 800 405"
            stroke="#2DD4BF"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2878FF]/40 bg-[#0D192B] font-mono text-sm font-bold text-[#2DD4BF]">
            YYÜ
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-[#F5F9FF]">
              YYÜ Teknoloji Topluluğu
            </p>
            <p className="text-xs text-[#A8B8CD]">
              Van Yüzüncü Yıl Üniversitesi
            </p>
          </div>
        </div>

        <div className="relative z-10 my-auto max-w-lg py-12">
          <span className="inline-flex items-center rounded-lg border border-[#1B2B43] bg-[#0D192B]/80 px-3 py-1 text-xs font-medium text-[#2DD4BF]">
            Kurumsal Yönetim Merkezi
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold leading-[1.12] tracking-tight text-[#F5F9FF] xl:text-[42px]">
            Topluluğu Yönet.
            <br />
            <span className="text-[#2DD4BF]">Geleceği Şekillendir.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#A8B8CD]">
            Etkinlikleri, içerikleri ve topluluk süreçlerini tek bir merkezden
            yönet.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-[#1B2B43]/80 pt-5 text-xs text-[#A8B8CD]">
          <span>Midnight Enterprise CMS</span>
          <span>RBAC Korumalı Yönetim Altyapısı</span>
        </div>
      </section>

      {/* Sağ Panel — Kimlik Doğrulama */}
      <section className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[440px] space-y-6">
          {/* Mobil Kompakt Marka Başlığı */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2878FF]/40 bg-[#0D192B] font-mono text-xs font-bold text-[#2DD4BF]">
              YYÜ
            </div>
            <div>
              <p className="text-sm font-semibold text-[#F5F9FF]">
                YYÜ Teknoloji Topluluğu
              </p>
              <p className="text-xs text-[#A8B8CD]">Yönetim Paneli</p>
            </div>
          </div>

          <div>
            <h1 className="font-display text-[28px] font-bold tracking-tight text-[#F5F9FF] sm:text-[32px]">
              Tekrar hoş geldiniz
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#A8B8CD]">
              Yönetim paneline erişmek için hesabınızla giriş yapın.
            </p>
          </div>

          {sessionExpired ? (
            <div
              role="status"
              className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-3 text-[13px] text-[#FCD34D]"
            >
              Oturum süreniz doldu. Güvenliğiniz için lütfen tekrar giriş yapın.
            </div>
          ) : null}

          <div className="rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-6 sm:p-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[13px] font-medium text-[#A8B8CD]"
                >
                  Kurumsal E-posta
                </label>
                <div className="relative mt-1.5">
                  <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8B8CD]" />
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={fieldError === "email"}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldError === "email") setFieldError(null);
                    }}
                    placeholder="ornek@yyuteknoloji.org"
                    className={cn(
                      "w-full rounded-[10px] border bg-[#081321] py-2.5 pl-10 pr-3.5 text-sm text-[#F5F9FF] placeholder:text-[#64748B] transition-colors duration-150 focus:outline-none",
                      fieldError === "email"
                        ? "border-[#EF4444] focus:border-[#EF4444]"
                        : "border-[#1B2B43] hover:border-[#304968] focus:border-[#2878FF]",
                    )}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[13px] font-medium text-[#A8B8CD]"
                >
                  Parola
                </label>
                <div className="relative mt-1.5">
                  <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8B8CD]" />
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    aria-invalid={fieldError === "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldError === "password") setFieldError(null);
                    }}
                    placeholder="••••••••"
                    className={cn(
                      "w-full rounded-[10px] border bg-[#081321] py-2.5 pl-10 pr-11 text-sm text-[#F5F9FF] placeholder:text-[#64748B] transition-colors duration-150 focus:outline-none",
                      fieldError === "password"
                        ? "border-[#EF4444] focus:border-[#EF4444]"
                        : "border-[#1B2B43] hover:border-[#304968] focus:border-[#2878FF]",
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Parolayı gizle" : "Parolayı göster"
                    }
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#A8B8CD] transition-colors duration-150 hover:bg-[#112039] hover:text-[#F5F9FF] focus-visible:outline-2 focus-visible:outline-[#2878FF]"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4" />
                    ) : (
                      <EyeIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {errorMessage ? (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-[13px] text-[#FCA5A5]"
                >
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2878FF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Giriş yapılıyor..." : "Giriş Yap"}
              </button>
            </form>
          </div>

          {isDemoAuthEnabled ? (
            <section
              aria-label="Geliştirici Araçları"
              className="rounded-[14px] border border-[#1B2B43] bg-[#080F1D]"
            >
              <button
                type="button"
                onClick={() => setDevToolsOpen((prev) => !prev)}
                aria-expanded={devToolsOpen}
                aria-controls="dev-demo-roles-panel"
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-[#0D192B]/70"
              >
                <span className="flex items-center gap-2.5">
                  <WrenchIcon className="h-4 w-4 text-[#F59E0B]" />
                  <span className="text-[13px] font-medium text-[#F5F9FF]">
                    Geliştirici Araçları
                  </span>
                  <AdminStatusBadge label="DEV" tone="warning" />
                </span>
                <ChevronDownIcon
                  className={cn(
                    "h-4 w-4 text-[#A8B8CD] transition-transform duration-200",
                    devToolsOpen && "rotate-180",
                  )}
                />
              </button>

              {devToolsOpen ? (
                <div
                  id="dev-demo-roles-panel"
                  className="border-t border-[#1B2B43] px-4 pb-4 pt-3"
                >
                  <p className="text-xs leading-relaxed text-[#A8B8CD]">
                    Yalnızca geliştirme ortamında geçerlidir. Production
                    derlemesinde bu panel tamamen devre dışı bırakılır.
                  </p>
                  <div className="mt-3 grid gap-2">
                    {DEMO_ROLES.map((item) => (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => handleDemoLogin(item.role)}
                        className="flex items-center justify-between rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-3 py-2 text-left transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039]"
                      >
                        <div>
                          <p className="text-[13px] font-semibold text-[#F5F9FF]">
                            {ROLE_LABELS[item.role]}
                          </p>
                          <p className="text-[11px] text-[#A8B8CD]">
                            {item.hint}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-[#2DD4BF]">
                          Seç →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

          <div className="text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] text-[#A8B8CD] transition-colors duration-150 hover:text-[#F5F9FF]"
            >
              <ExternalLinkIcon className="h-3.5 w-3.5" />
              <span>Ana web sitesine geri dön</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
