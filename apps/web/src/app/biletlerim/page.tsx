"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMemberAuth } from "@/components/auth/member-auth-provider";
import { DigitalEventTicket } from "@/components/tickets/digital-event-ticket";
import { TicketCancelDialog } from "@/components/tickets/ticket-cancel-dialog";
import { TicketEmptyState } from "@/components/tickets/ticket-empty-state";
import { TicketSkeleton } from "@/components/tickets/ticket-skeleton";
import {
  resolveEffectiveTicketState,
  TicketStatusBadge,
} from "@/components/tickets/ticket-status-badge";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import {
  APPROVED_MEMBERSHIP_BACKEND_VERIFIED,
  cancelMyRegistration,
  fetchMyRegistrations,
  type MemberRegistrationItem,
} from "@/lib/api/member-registrations";

type TicketTab = "active" | "past";

function formatRefreshTime(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(d);
}

export default function MemberTicketsPage() {
  const { session, isLoading } = useMemberAuth();
  const [registrations, setRegistrations] = useState<MemberRegistrationItem[]>(
    [],
  );
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TicketTab>("active");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const refreshingRef = useRef(false);

  const loadRegistrations = useCallback(
    async (
      accessToken: string,
      options?: { isManualRefresh?: boolean; signal?: AbortSignal },
    ) => {
      if (options?.isManualRefresh) {
        if (refreshingRef.current) return;
        refreshingRef.current = true;
        setRefreshing(true);
        setStatusNotice(null);
      } else {
        setLoadingTickets(true);
        setError(null);
      }

      try {
        const items = await fetchMyRegistrations(accessToken, options?.signal);
        if (options?.signal?.aborted) return;
        setRegistrations(items);
        setLastUpdatedAt(new Date().toISOString());
        if (options?.isManualRefresh) {
          setStatusNotice({
            type: "success",
            text: "Biletler güncellendi.",
          });
        }
      } catch (err) {
        if (options?.signal?.aborted) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Etkinlik kayıtları yüklenemedi.";
        if (options?.isManualRefresh) {
          setStatusNotice({ type: "error", text: msg });
        } else {
          setError(msg);
        }
      } finally {
        if (!options?.signal?.aborted) {
          setLoadingTickets(false);
          setRefreshing(false);
        }
        refreshingRef.current = false;
      }
    },
    [],
  );

  // Çıkış veya kullanıcı değişiminde önceki bilet verilerini ve açık bileti temizle
  useEffect(() => {
    setSelectedTicketId(null);
    setCancelTargetId(null);
    setStatusNotice(null);
    if (!session?.accessToken) {
      setRegistrations([]);
      setError(null);
      setLastUpdatedAt(null);
      setLoadingTickets(false);
      return;
    }

    const controller = new AbortController();
    void loadRegistrations(session.accessToken, { signal: controller.signal });
    return () => controller.abort();
  }, [session?.accessToken, session?.user.id, loadRegistrations]);

  // Sekmeye geri dönüldüğünde güncel bilet durumunu kontrol et
  useEffect(() => {
    if (!session?.accessToken) return;
    const token = session.accessToken;
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void loadRegistrations(token, { isManualRefresh: true });
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [session?.accessToken, loadRegistrations]);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16">
        <TicketSkeleton />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <section className="rounded-[22px] border border-[#28364C] bg-[#0C182B] p-8 space-y-4">
          <h1 className="font-[var(--font-heading)] text-2xl font-bold text-[#F5F8FF]">
            Biletlerim
          </h1>
          <p className="text-sm text-[#B2C2D6]">
            Katıldığınız etkinlikleri ve dijital biletlerinizi görüntülemek için
            üye girişi yapmanız gerekiyor.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/giris"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#2878FF] px-5 text-sm font-semibold text-white hover:brightness-110"
            >
              Üye Girişi
            </Link>
            <Link
              href="/basvuru"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#28364C] px-5 text-sm font-semibold text-[#F5F8FF] hover:border-[#38BDF8]"
            >
              Topluluğa Katıl
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const activeTickets = registrations
    .filter((reg) => {
      const state = resolveEffectiveTicketState(reg.status, reg.event?.status);
      return state === "ACTIVE";
    })
    .sort((a, b) => {
      const ta = a.event?.startsAt ? Date.parse(a.event.startsAt) : Infinity;
      const tb = b.event?.startsAt ? Date.parse(b.event.startsAt) : Infinity;
      return ta - tb;
    });

  const pastTickets = registrations.filter((reg) => {
    const state = resolveEffectiveTicketState(reg.status, reg.event?.status);
    return state !== "ACTIVE";
  });

  const displayedTickets =
    activeTab === "active" ? activeTickets : pastTickets;
  const selectedRegistration =
    registrations.find((r) => r.id === selectedTicketId) ?? null;
  const cancelTargetRegistration =
    registrations.find((r) => r.id === cancelTargetId) ?? null;
  const lastUpdatedText = formatRefreshTime(lastUpdatedAt);

  const handleConfirmCancel = async () => {
    if (!cancelTargetRegistration || !session?.accessToken || cancelling) {
      return;
    }

    setCancelling(true);
    setStatusNotice(null);
    try {
      const updated = await cancelMyRegistration(
        cancelTargetRegistration.id,
        session.accessToken,
      );
      setRegistrations((prev) =>
        prev.map((item) =>
          item.id === cancelTargetRegistration.id
            ? {
                ...item,
                ...(updated ?? {}),
                status: updated?.status ?? "CANCELLED",
              }
            : item,
        ),
      );
      if (selectedTicketId === cancelTargetRegistration.id) {
        setSelectedTicketId(null);
      }
      setCancelTargetId(null);
      setStatusNotice({
        type: "success",
        text: "Etkinlik kaydınız başarıyla iptal edildi.",
      });
    } catch (err) {
      setCancelTargetId(null);
      setStatusNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Bilet iptali şu anda gerçekleştirilemedi.",
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 space-y-6 sm:px-6 lg:py-16">
      <header className="yyu-no-print flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#28364C] bg-[#0C182B] p-6">
        <div>
          <h1 className="font-[var(--font-heading)] text-2xl font-bold text-[#F5F8FF] sm:text-3xl">
            Biletlerim
          </h1>
          <p className="mt-1 text-sm text-[#B2C2D6]">
            Katıldığınız etkinlikleri ve dijital biletlerinizi buradan
            yönetebilirsiniz.
          </p>
          {lastUpdatedText ? (
            <p className="mt-1 font-mono text-[11px] text-[#B2C2D6]/75">
              Son güncelleme: {lastUpdatedText}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={refreshing || loadingTickets}
            onClick={() =>
              void loadRegistrations(session.accessToken!, {
                isManualRefresh: true,
              })
            }
            className="inline-flex min-h-[42px] items-center rounded-xl border border-[#28364C] bg-[#060E1C] px-4 text-xs font-semibold text-[#68F4CE] transition hover:border-[#68F4CE] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {refreshing ? "Yenileniyor..." : "Biletleri Yenile"}
          </button>
          <Link
            href="/etkinlikler"
            className="inline-flex min-h-[42px] items-center rounded-xl border border-[#28364C] bg-[#060E1C] px-4 text-xs font-semibold text-[#F5F8FF] transition hover:border-[#38BDF8]"
          >
            Etkinlikleri Keşfet
          </Link>
        </div>
      </header>

      {!APPROVED_MEMBERSHIP_BACKEND_VERIFIED ? (
        <div
          role="note"
          className="yyu-no-print rounded-2xl border border-amber-500/35 bg-amber-500/10 px-5 py-3.5 text-xs leading-relaxed text-amber-200"
        >
          Yeni etkinlik kayıtları onaylı üyelik doğrulaması tamamlandığında
          aktif olacaktır. Mevcut kayıtlarınız ve biletleriniz aşağıda yer alır.
        </div>
      ) : null}

      {statusNotice ? (
        <div
          role={statusNotice.type === "error" ? "alert" : "status"}
          className={`yyu-no-print rounded-2xl border px-5 py-3 text-xs ${
            statusNotice.type === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-200"
              : "border-[#68F4CE]/40 bg-[#68F4CE]/10 text-[#68F4CE]"
          }`}
        >
          {statusNotice.text}
        </div>
      ) : null}

      {/* Sekmeler */}
      <div
        role="tablist"
        aria-label="Bilet kategorileri"
        className="yyu-no-print flex flex-wrap gap-1 rounded-xl border border-[#28364C] bg-[#060E1C] p-1 sm:inline-flex"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "active"}
          onClick={() => setActiveTab("active")}
          className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition ${
            activeTab === "active"
              ? "bg-[#0C182B] text-[#68F4CE] shadow"
              : "text-[#B2C2D6] hover:text-[#F5F8FF]"
          }`}
        >
          Aktif Biletler ({activeTickets.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "past"}
          onClick={() => setActiveTab("past")}
          className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition ${
            activeTab === "past"
              ? "bg-[#0C182B] text-[#38BDF8] shadow"
              : "text-[#B2C2D6] hover:text-[#F5F8FF]"
          }`}
        >
          Geçmiş Etkinlikler ({pastTickets.length})
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="yyu-no-print rounded-2xl border border-red-500/40 bg-red-500/10 px-5 py-4 text-xs text-red-200"
        >
          {error}
        </div>
      ) : null}

      {loadingTickets ? (
        <TicketSkeleton />
      ) : displayedTickets.length === 0 ? (
        <div className="yyu-no-print">
          <TicketEmptyState
            message={
              activeTab === "active"
                ? "Henüz bir etkinlik biletiniz bulunmuyor."
                : "Geçmiş veya tamamlanmış etkinlik kaydınız bulunmuyor."
            }
          />
        </div>
      ) : (
        <div className="yyu-no-print grid gap-4 sm:grid-cols-2">
          {displayedTickets.map((reg) => {
            const ticketState = resolveEffectiveTicketState(
              reg.status,
              reg.event?.status,
            );
            const dateRange = reg.event?.startsAt
              ? formatIstanbulDateRange(
                  reg.event.startsAt,
                  reg.event.endsAt ?? null,
                )
              : null;

            return (
              <article
                key={reg.id}
                className="min-w-0 flex flex-col justify-between rounded-[22px] border border-[#28364C] bg-[#0C182B] p-5 space-y-4 transition hover:border-[#38BDF8]/60"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="min-w-0 break-words font-[var(--font-heading)] text-base font-bold text-[#F5F8FF]">
                      {reg.event?.title ?? "Topluluk Etkinliği"}
                    </h2>
                    <TicketStatusBadge state={ticketState} />
                  </div>

                  {dateRange ? (
                    <div className="space-y-1 text-xs text-[#B2C2D6]">
                      <p>{dateRange.dateText}</p>
                      <p className="font-mono text-[#38BDF8]">
                        {dateRange.timeText}
                      </p>
                    </div>
                  ) : null}

                  {reg.event?.location ? (
                    <p className="text-xs text-[#B2C2D6]">
                      {reg.event.location}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTicketId(reg.id)}
                    className="inline-flex min-h-[42px] items-center rounded-xl bg-[#2878FF] px-4 text-xs font-semibold text-white transition hover:brightness-110 cursor-pointer"
                  >
                    Bileti Göster
                  </button>
                  {reg.event?.slug ? (
                    <Link
                      href={`/etkinlikler/${reg.event.slug}`}
                      className="inline-flex min-h-[42px] items-center rounded-xl border border-[#28364C] px-3.5 text-xs font-medium text-[#B2C2D6] hover:text-[#F5F8FF]"
                    >
                      Etkinlik Detayı
                    </Link>
                  ) : null}
                  {ticketState === "ACTIVE" ? (
                    <button
                      type="button"
                      onClick={() => setCancelTargetId(reg.id)}
                      className="inline-flex min-h-[42px] items-center rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 text-xs font-medium text-red-200 transition hover:bg-red-500/20 cursor-pointer"
                    >
                      Kaydı İptal Et
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Seçili Dijital Bilet Detay Penceresi */}
      {selectedRegistration ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dijital Etkinlik Bileti"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#060E1C]/85 p-4 backdrop-blur-sm print:static print:bg-white print:p-0"
          onClick={() => setSelectedTicketId(null)}
        >
          <div
            className="w-full max-w-md print:max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <DigitalEventTicket
              registration={selectedRegistration}
              attendeeName={session.user.fullName}
              onClose={() => setSelectedTicketId(null)}
              onRegistrationUpdated={(updated) => {
                setRegistrations((prev) =>
                  prev.map((item) => (item.id === updated.id ? updated : item)),
                );
              }}
            />
          </div>
        </div>
      ) : null}

      <TicketCancelDialog
        registration={cancelTargetRegistration}
        submitting={cancelling}
        onCancel={() => setCancelTargetId(null)}
        onConfirm={() => void handleConfirmCancel()}
      />
    </main>
  );
}
