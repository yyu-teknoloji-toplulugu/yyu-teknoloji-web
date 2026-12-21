"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { sanitizeAvatarUrl, updateMyProfile } from "@/lib/api/member-profile";
import type { MemberProfile } from "@/types/profile";

interface ProfileFormProps {
  profile: MemberProfile;
  accessToken: string;
  onUpdated: (updated: MemberProfile) => void;
}

export function ProfileForm({
  profile,
  accessToken,
  onUpdated,
}: ProfileFormProps) {
  const idPrefix = useId();
  const [fullName, setFullName] = useState(profile.fullName);
  const [department, setDepartment] = useState(profile.department ?? "");
  const [studentNumber, setStudentNumber] = useState(
    profile.studentNumber ?? "",
  );
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setFullName(profile.fullName);
    setDepartment(profile.department ?? "");
    setStudentNumber(profile.studentNumber ?? "");
    setPhone(profile.phone ?? "");
    setAvatarUrl(profile.avatarUrl ?? "");
  }, [profile]);

  const isDirty =
    fullName.trim() !== profile.fullName ||
    department.trim() !== (profile.department ?? "") ||
    studentNumber.trim() !== (profile.studentNumber ?? "") ||
    phone.trim() !== (profile.phone ?? "") ||
    avatarUrl.trim() !== (profile.avatarUrl ?? "");

  const handleReset = () => {
    setFullName(profile.fullName);
    setDepartment(profile.department ?? "");
    setStudentNumber(profile.studentNumber ?? "");
    setPhone(profile.phone ?? "");
    setAvatarUrl(profile.avatarUrl ?? "");
    setFieldError(null);
    setFeedback(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setFieldError("Ad Soyad en az 2 karakter olmalıdır.");
      setFeedback(null);
      return;
    }

    const trimmedAvatar = avatarUrl.trim();
    if (trimmedAvatar && !sanitizeAvatarUrl(trimmedAvatar)) {
      setFieldError(
        "Profil fotoğrafı bağlantısı geçerli bir http:// veya https:// adresi olmalıdır.",
      );
      setFeedback(null);
      return;
    }

    setFieldError(null);
    setFeedback(null);
    setSubmitting(true);

    try {
      const updated = await updateMyProfile(accessToken, {
        fullName: trimmedName,
        department: department.trim() || null,
        studentNumber: studentNumber.trim() || null,
        phone: phone.trim() || null,
        avatarUrl: trimmedAvatar || null,
      });
      onUpdated(updated);
      setFeedback({
        type: "success",
        text: "Profil bilgileriniz başarıyla güncellendi.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Profil bilgileri güncellenemedi. Lütfen tekrar deneyin.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby={`${idPrefix}-heading`}
      className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6 sm:p-8"
    >
      <div className="mb-6">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-mint)]">
          Hesap Ayarları
        </span>
        <h2
          id={`${idPrefix}-heading`}
          className="mt-1 font-[var(--font-heading)] text-xl font-bold text-[var(--text-primary)]"
        >
          Profil Bilgilerini Güncelle
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          Topluluk kayıtlarında ve dijital etkinlik biletlerinde görünen temel
          bilgilerinizi güncel tutabilirsiniz.
        </p>
      </div>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor={`${idPrefix}-email`}
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              E-posta Adresi
            </label>
            <input
              id={`${idPrefix}-email`}
              type="email"
              value={profile.email}
              readOnly
              disabled
              aria-describedby={`${idPrefix}-email-hint`}
              className="mt-1.5 min-h-[44px] w-full cursor-not-allowed rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-3.5 text-sm text-[var(--text-muted)]"
            />
            <p
              id={`${idPrefix}-email-hint`}
              className="mt-1 text-[11px] text-[var(--text-muted)]"
            >
              E-posta adresi güvenlik nedeniyle buradan değiştirilemez.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor={`${idPrefix}-fullName`}
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Ad Soyad <span className="text-red-400">*</span>
            </label>
            <input
              id={`${idPrefix}-fullName`}
              type="text"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              aria-invalid={Boolean(fieldError && fullName.trim().length < 2)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent-cyan)] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-department`}
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Bölüm
            </label>
            <input
              id={`${idPrefix}-department`}
              type="text"
              maxLength={120}
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              placeholder="Örn. Bilgisayar Mühendisliği"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent-cyan)] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-studentNumber`}
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Öğrenci Numarası
            </label>
            <input
              id={`${idPrefix}-studentNumber`}
              type="text"
              inputMode="numeric"
              maxLength={32}
              value={studentNumber}
              onChange={(event) => setStudentNumber(event.target.value)}
              placeholder="Örn. 2210001001"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 font-mono text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent-cyan)] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-phone`}
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Telefon
            </label>
            <input
              id={`${idPrefix}-phone`}
              type="tel"
              autoComplete="tel"
              maxLength={24}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="05XX XXX XX XX"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent-cyan)] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-avatarUrl`}
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Profil Fotoğrafı URL (Opsiyonel)
            </label>
            <input
              id={`${idPrefix}-avatarUrl`}
              type="url"
              value={avatarUrl}
              onChange={(event) => setAvatarUrl(event.target.value)}
              placeholder="https://..."
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent-cyan)] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        {fieldError ? (
          <div
            role="alert"
            className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200"
          >
            {fieldError}
          </div>
        ) : null}

        {feedback ? (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
              feedback.type === "error"
                ? "border-red-500/40 bg-red-500/10 text-red-200"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={!isDirty || submitting}
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            Değişiklikleri Geri Al
          </button>
          <button
            type="submit"
            disabled={!isDirty || submitting}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--accent-primary)] px-6 text-xs font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
          </button>
        </div>
      </form>
    </section>
  );
}
