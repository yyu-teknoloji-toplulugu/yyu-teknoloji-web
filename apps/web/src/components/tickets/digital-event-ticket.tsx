"use client";

import { useEffect, useRef, useState } from "react";
import { useMemberAuth } from "@/components/auth/member-auth-provider";
import { TicketFullscreenDialog } from "@/components/tickets/ticket-fullscreen-dialog";
import { TicketInformation } from "@/components/tickets/ticket-information";
import { TicketQRCode } from "@/components/tickets/ticket-qr-code";
import {
  resolveEffectiveTicketState,
  TicketStatusBadge,
} from "@/components/tickets/ticket-status-badge";
import { CommunityLogo } from "@/components/ui/community-logo";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { MemberRegistrationItem } from "@/lib/api/member-registrations";
import {
  exportTicketAsPdf,
  exportTicketAsPng,
  verifyLiveTicketForExport,
} from "@/lib/tickets/ticket-export";

interface DigitalEventTicketProps {
  registration: MemberRegistrationItem;
  attendeeName?: string | null;
  onClose?: () => void;
  onRegistrationUpdated?: (updated: MemberRegistrationItem) => void;
}

export function DigitalEventTicket({
  registration,
  attendeeName,
  onClose,
  onRegistrationUpdated,
}: DigitalEventTicketProps) {
  const { session } = useMemberAuth();
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exportingKind, setExportingKind] = useState<
    "png" | "pdf" | "print" | null
  >(null);
  const [exportStatus, setExportStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const exportingRef = useRef(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const eventId = registration.eventId ?? registration.event?.id ?? "";
  const eventTitle = registration.event?.title ?? "Topluluk Etkinliği";
  const ticketState = resolveEffectiveTicketState(
    registration.status,
    registration.event?.status,
  );

  const isQrAllowed = ticketState === "ACTIVE";
  const checkedInFormatted = registration.checkedInAt
    ? formatIstanbulDateRange(registration.checkedInAt, null)
    : null;

  // Çıkış veya kullanıcı değişiminde geçici dışa aktarma durumunu temizle
  useEffect(() => {
    setMenuOpen(false);
    setExportStatus(null);
    setFullscreenOpen(false);
  }, [session?.user.id, registration.id]);

  // Menü açıkken ESC ve dış tıklama ile kapat
  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const handleExport = async (kind: "png" | "pdf" | "print") => {
    if (exportingRef.current || !isQrAllowed) return;
    exportingRef.current = true;
    setExportingKind(kind);
    setExportStatus(null);

    try {
      const verified = await verifyLiveTicketForExport({
        accessToken: session?.accessToken,
        registrationId: registration.id,
        eventId,
      });

      if (!verified.ok) {
        setExportStatus({ type: "error", text: verified.message });
        setMenuOpen(false);
        return;
      }

      onRegistrationUpdated?.(verified.registration);

      if (kind === "png") {
        await exportTicketAsPng({
          registration: verified.registration,
          attendeeName,
          qr: verified.qr,
        });
        setExportStatus({ type: "success", text: "İndirme başlatıldı." });
      } else if (kind === "pdf") {
        await exportTicketAsPdf({
          registration: verified.registration,
          attendeeName,
          qr: verified.qr,
        });
        setExportStatus({ type: "success", text: "İndirme başlatıldı." });
      } else {
        setMenuOpen(false);
        window.setTimeout(() => {
          window.print();
        }, 60);
      }
      setMenuOpen(false);
    } catch (err) {
      setExportStatus({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Bilet dışa aktarılırken bir hata oluştu.",
      });
    } finally {
      exportingRef.current = false;
      setExportingKind(null);
    }
  };

  return (
    <>
      <article className="yyu-ticket-printable relative overflow-hidden rounded-[22px] border border-[#28364C] bg-gradient-to-b from-[#0C182B] to-[#060E1C] shadow-2xl transition-all duration-350 motion-reduce:transition-none">
        {/* Üst Bölüm */}
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CommunityLogo className="h-7 w-7" />
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#38BDF8]">
                DİJİTAL ETKİNLİK BİLETİ
              </span>
            </div>
            <div className="flex items-center gap-2">
              <TicketStatusBadge state={ticketState} />
              {onClose ? (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Bilet detayını kapat"
                  className="yyu-no-print inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#28364C] bg-[#060E1C] text-xs text-[#F5F8FF] hover:border-[#38BDF8]"
                >
                  ✕
                </button>
              ) : null}
            </div>
          </div>

          {registration.event?.coverImageUrl ? (
            <div className="overflow-hidden rounded-xl border border-[#28364C]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={registration.event.coverImageUrl}
                alt={eventTitle}
                width={640}
                height={144}
                loading="lazy"
                decoding="async"
                className="h-36 w-full object-cover"
              />
            </div>
          ) : null}

          <h2 className="font-[var(--font-heading)] text-xl font-bold tracking-tight text-[#F5F8FF]">
            {eventTitle}
          </h2>

          {/* Orta Bölüm */}
          <div className="rounded-xl border border-[#28364C]/80 bg-[#060E1C]/75 p-4">
            <TicketInformation
              attendeeName={attendeeName}
              startsAt={registration.event?.startsAt}
              endsAt={registration.event?.endsAt}
              location={registration.event?.location}
              registrationId={registration.id}
            />
          </div>
        </div>

        {/* Kesikli Bilet Ayırıcı + Sağ/Sol Yarım Daire Kesikler */}
        <div className="relative flex items-center px-4" aria-hidden="true">
          <span className="-ml-7 h-6 w-6 shrink-0 rounded-full border border-[#28364C] bg-[#050A13]" />
          <div className="w-full border-t border-dashed border-[#28364C]" />
          <span className="-mr-7 h-6 w-6 shrink-0 rounded-full border border-[#28364C] bg-[#050A13]" />
        </div>

        {/* Alt Bölüm */}
        <div className="p-6 text-center space-y-4">
          {isQrAllowed ? (
            <>
              <div className="flex justify-center">
                <TicketQRCode
                  qrPayload={registration.qrPayload}
                  eventId={eventId}
                  sizePx={210}
                />
              </div>
              <p className="text-xs text-[#B2C2D6]">
                Girişte bu QR kodu görevliye gösteriniz.
              </p>
              <p className="text-[11px] text-[#B2C2D6]/80">
                Biletiniz kişiye özeldir. QR kodunuzu başkalarıyla paylaşmayınız.
              </p>

              {exportStatus ? (
                <div
                  role={exportStatus.type === "error" ? "alert" : "status"}
                  className={`yyu-no-print rounded-xl border px-3.5 py-2 text-xs ${
                    exportStatus.type === "error"
                      ? "border-red-500/40 bg-red-500/10 text-red-200"
                      : "border-[#68F4CE]/40 bg-[#68F4CE]/10 text-[#68F4CE]"
                  }`}
                >
                  {exportStatus.text}
                </div>
              ) : null}

              {registration.qrPayload ? (
                <div className="yyu-no-print flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setFullscreenOpen(true)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#68F4CE]/45 bg-[#68F4CE]/12 px-4 text-xs font-semibold text-[#68F4CE] transition hover:bg-[#68F4CE]/20 sm:flex-initial"
                  >
                    Tam Ekran Göster
                  </button>

                  <div ref={menuContainerRef} className="relative flex-1 sm:flex-initial">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      disabled={exportingKind !== null}
                      onClick={() => setMenuOpen((prev) => !prev)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2878FF] px-4 text-xs font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span>
                        {exportingKind ? "Hazırlanıyor..." : "Bileti İndir"}
                      </span>
                      <span aria-hidden="true" className="text-[10px]">
                        ▾
                      </span>
                    </button>

                    {menuOpen ? (
                      <div
                        role="menu"
                        aria-label="Bilet indirme seçenekleri"
                        className="absolute right-0 bottom-full z-30 mb-2 w-56 rounded-xl border border-[#28364C] bg-[#060E1C] p-1.5 text-left shadow-2xl"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          disabled={exportingKind !== null}
                          onClick={() => void handleExport("png")}
                          className="flex w-full min-h-[42px] items-center rounded-lg px-3 text-xs font-medium text-[#F5F8FF] transition hover:bg-[#0C182B]"
                        >
                          Görsel olarak indir (.PNG)
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          disabled={exportingKind !== null}
                          onClick={() => void handleExport("pdf")}
                          className="flex w-full min-h-[42px] items-center rounded-lg px-3 text-xs font-medium text-[#F5F8FF] transition hover:bg-[#0C182B]"
                        >
                          PDF olarak indir (.PDF)
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          disabled={exportingKind !== null}
                          onClick={() => void handleExport("print")}
                          className="flex w-full min-h-[42px] items-center rounded-lg px-3 text-xs font-medium text-[#F5F8FF] transition hover:bg-[#0C182B]"
                        >
                          Bileti yazdır
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </>
          ) : ticketState === "ATTENDED" ? (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-1.5">
              <p className="text-sm font-semibold text-emerald-300">
                Etkinliğe Katılım Sağlandı
              </p>
              {checkedInFormatted ? (
                <p className="font-mono text-xs text-emerald-200/85">
                  Yoklama: {checkedInFormatted.dateText} ·{" "}
                  {checkedInFormatted.timeText}
                </p>
              ) : null}
            </div>
          ) : ticketState === "CANCELLED" ? (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-xs text-red-200">
              Bu bilet iptal edildiği için giriş QR kodu görüntülenemez.
            </div>
          ) : ticketState === "EVENT_CANCELLED" ? (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-xs text-red-200">
              Etkinlik iptal edildiği için giriş QR kodu devre dışıdır.
            </div>
          ) : ticketState === "EVENT_COMPLETED" ? (
            <div className="rounded-xl border border-[#28364C] bg-[#060E1C] p-4 text-xs text-[#B2C2D6]">
              Etkinlik sona erdiği için aktif giriş QR kodu kapatılmıştır.
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200">
              Bilet durumu doğrulanamadığı için QR kodu görüntülenemiyor.
            </div>
          )}
        </div>
      </article>

      {isQrAllowed ? (
        <TicketFullscreenDialog
          open={fullscreenOpen}
          onClose={() => setFullscreenOpen(false)}
          eventId={eventId}
          eventTitle={eventTitle}
          attendeeName={attendeeName}
          qrPayload={registration.qrPayload}
          ticketState={ticketState}
        />
      ) : null}
    </>
  );
}
