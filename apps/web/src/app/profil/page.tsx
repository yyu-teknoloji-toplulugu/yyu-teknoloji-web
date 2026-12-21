"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useMemberAuth } from "@/components/auth/member-auth-provider";
import {
  MembershipStatusBadge,
  resolveMembershipStatusMeta,
} from "@/components/profile/membership-status-badge";
import { PastEventsSummary } from "@/components/profile/past-events-summary";
import { ProfileForm } from "@/components/profile/profile-form";
import { fetchMyProfile } from "@/lib/api/member-profile";
import {
  fetchMyRegistrations,
  type MemberRegistrationItem,
} from "@/lib/api/member-registrations";
import { formatShortDate } from "@/lib/utils/date";
import type { UserRole } from "@/types/admin";
import type { MemberProfile } from "@/types/profile";

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Süper Yönetici",
  BOARD_MEMBER: "Yönetim Kurulu",
  EDITOR: "Editör",
  COMMITTEE_LEAD: "Komite Lideri",
  MEMBER: "Topluluk Üyesi",
};

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toLocaleUpperCase("tr-TR") || "ÜY"
  );
}

export default function MemberProfilePage() {
  const { session, isLoading: authLoading, updateSessionUser } =
    useMemberAuth();

  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [registrations, setRegistrations] = useState<MemberRegistrationItem[]>(
    [],
  );
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);

  const loadProfile = useCallback(
    async (accessToken: string, signal?: AbortSignal) => {
      setProfileLoading(true);
      setProfileError(null);
      try {
        const result = await fetchMyProfile(accessToken, signal);
        if (signal?.aborted) return;
        if (result.profile) {
          setProfile(result.profile);
          setAvatarFailed(false);
        } else {
          setProfileError(
            result.error ?? "Profil bilgileri şu anda alınamadı.",
          );
        }
      } catch (err) {
        if (signal?.aborted) return;
        setProfileError(
          err instanceof Error
            ? err.message
            : "Profil bilgileri yüklenirken bir hata oluştu.",
        );
      } finally {
        if (!signal?.aborted) {
          setProfileLoading(false);
        }
      }
    },
    [],
  );

  const loadRegistrations = useCallback(
    async (accessToken: string, signal?: AbortSignal) => {
      setEventsLoading(true);
      setEventsError(null);
      try {
        const items = await fetchMyRegistrations(accessToken, signal);
        if (signal?.aborted) return;
        setRegistrations(items);
      } catch (err) {
        if (signal?.aborted) return;
        setEventsError(
          err instanceof Error
            ? err.message
            : "Etkinlik kayıtları yüklenemedi.",
        );
      } finally {
        if (!signal?.aborted) {
          setEventsLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (!session?.accessToken) {
      setProfile(null);
      setProfileError(null);
      setRegistrations([]);
      setEventsError(null);
      return;
    }

    const controller = new AbortController();
    void loadProfile(session.accessToken, controller.signal);
    void loadRegistrations(session.accessToken, controller.signal);
    return () => controller.abort();
  }, [session?.accessToken, session?.user.id, loadProfile, loadRegistrations]);

  if (authLoading) {
    return (
      <main
        aria-busy="true"
        aria-label="Üye profili yükleniyor"
        className="mx-auto max-w-5xl space-y-6 px-4 pt-28 pb-20 sm:px-6 sm:pt-32"
      >
        <div className="h-36 w-full animate-pulse rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)]" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)] lg:col-span-7" />
          <div className="h-96 animate-pulse rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)] lg:col-span-5" />
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto max-w-lg px-4 pt-32 pb-20 text-center">
        <section className="space-y-4 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)]/95 p-8">
          <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-mint)]">
            Üye Hesabı
          </span>
          <h1 className="font-[var(--font-heading)] text-2xl font-bold text-[var(--text-primary)]">
            Profilim
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Üye bilgilerinizi görüntülemek, profilinizi güncellemek ve geçmiş
            etkinlik özetinize erişmek için üye girişi yapmanız gerekiyor.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/giris?returnTo=/profil"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent-primary)] px-5 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Üye Girişi
            </Link>
            <Link
              href="/basvuru"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-subtle)] px-5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)]"
            >
              Topluluğa Katıl
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const effectiveProfile: MemberProfile = profile ?? {
    id: session.user.id,
    email: session.user.email,
    fullName: session.user.fullName,
    department: null,
    studentNumber: null,
    phone: null,
    avatarUrl: null,
    role: session.user.role,
    membershipStatus: session.user.membershipStatus ?? null,
    createdAt: null,
  };

  const membershipMeta = resolveMembershipStatusMeta(
    effectiveProfile.membershipStatus,
  );

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pt-28 pb-20 sm:px-6 sm:pt-32 lg:pt-36">
      {/* Üst Profil Özet Başlığı */}
      <header className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {effectiveProfile.avatarUrl && !avatarFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={effectiveProfile.avatarUrl}
                alt={effectiveProfile.fullName}
                width={64}
                height={64}
                onError={() => setAvatarFailed(true)}
                className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--border-subtle)] object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--accent-cyan)]/35 bg-[var(--bg-secondary)] font-mono text-lg font-bold text-[var(--accent-cyan)]"
              >
                {getInitials(effectiveProfile.fullName)}
              </div>
            )}

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-[var(--font-heading)] text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                  {effectiveProfile.fullName}
                </h1>
                <MembershipStatusBadge
                  status={effectiveProfile.membershipStatus}
                />
              </div>
              <p className="truncate text-sm text-[var(--text-secondary)]">
                {effectiveProfile.email}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                <span>{ROLE_LABELS[effectiveProfile.role] ?? "Üye"}</span>
                {effectiveProfile.department ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{effectiveProfile.department}</span>
                  </>
                ) : null}
                {effectiveProfile.createdAt ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Katılım: {formatShortDate(effectiveProfile.createdAt)}
                    </span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/biletlerim"
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-cyan)]"
            >
              Biletlerim
            </Link>
            <Link
              href="/etkinlikler"
              className="inline-flex min-h-[42px] items-center rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white transition hover:brightness-110"
            >
              Etkinlikleri Keşfet
            </Link>
          </div>
        </div>

        <p className="mt-4 border-t border-[var(--border-subtle)] pt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          {membershipMeta.description}
        </p>
      </header>

      {profileError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-5 py-3.5 text-xs text-amber-200"
        >
          <span>
            Detaylı profil bilgileri sunucudan alınamadı ({profileError}). Temel
            oturum bilgileri gösteriliyor.
          </span>
          {session.accessToken ? (
            <button
              type="button"
              onClick={() => void loadProfile(session.accessToken!)}
              className="inline-flex min-h-[36px] items-center rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 font-semibold text-amber-100 transition hover:bg-amber-500/25 cursor-pointer"
            >
              Tekrar Dene
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          {profileLoading && !profile ? (
            <div
              aria-busy="true"
              className="h-96 animate-pulse rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)]"
            />
          ) : session.accessToken ? (
            <ProfileForm
              profile={effectiveProfile}
              accessToken={session.accessToken}
              onUpdated={(updated) => {
                setProfile(updated);
                setAvatarFailed(false);
                updateSessionUser({
                  fullName: updated.fullName,
                  membershipStatus: updated.membershipStatus,
                });
              }}
            />
          ) : null}
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <section
            aria-labelledby="membership-card-heading"
            className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)]/90 p-6"
          >
            <h2
              id="membership-card-heading"
              className="font-[var(--font-heading)] text-base font-bold text-[var(--text-primary)]"
            >
              Üyelik Özeti
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--text-muted)]">Üyelik Durumu</dt>
                <dd>
                  <MembershipStatusBadge
                    status={effectiveProfile.membershipStatus}
                  />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--text-muted)]">Rol</dt>
                <dd className="font-medium text-[var(--text-primary)]">
                  {ROLE_LABELS[effectiveProfile.role] ?? "Üye"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--text-muted)]">Bölüm</dt>
                <dd className="text-right font-medium text-[var(--text-primary)]">
                  {effectiveProfile.department ?? "Belirtilmedi"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--text-muted)]">Öğrenci No</dt>
                <dd className="font-mono text-[var(--text-primary)]">
                  {effectiveProfile.studentNumber ?? "Belirtilmedi"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--text-muted)]">Telefon</dt>
                <dd className="font-mono text-[var(--text-primary)]">
                  {effectiveProfile.phone ?? "Belirtilmedi"}
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      {/* Geçmiş Etkinlik Özeti */}
      <PastEventsSummary
        registrations={registrations}
        loading={eventsLoading}
        error={eventsError}
        onRetry={() => {
          if (session.accessToken) {
            void loadRegistrations(session.accessToken);
          }
        }}
      />
    </main>
  );
}
