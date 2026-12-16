"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";
import { CloseIcon, MapPinIcon } from "@/components/admin/admin-icons";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  createAdminEvent,
  formatIstanbulDateRange,
  istanbulDateTimeToIso,
  validateCreateEventInput,
} from "@/lib/api/admin-events";
import { getCommittees } from "@/lib/api/community";
import type { CommitteeItem } from "@/types/community";
import type { AdminEventCreateInput } from "@/types/event-admin";

export function EventForm() {
  const router = useRouter();
  const { session } = useAdminAuth();

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("14:00");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("17:00");
  const [location, setLocation] = useState("");
  const [committeeId, setCommitteeId] = useState("");
  const [capacityStr, setCapacityStr] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverImageError, setCoverImageError] = useState(false);

  const [committees, setCommittees] = useState<CommitteeItem[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getCommittees().then((items) => {
      if (active) setCommittees(items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const startsAtIso = useMemo(
    () => istanbulDateTimeToIso(startDate, startTime),
    [startDate, startTime],
  );
  const endsAtIso = useMemo(
    () => (endDate ? istanbulDateTimeToIso(endDate, endTime || "17:00") : null),
    [endDate, endTime],
  );

  const formattedSummaryDate = useMemo(() => {
    if (!startsAtIso) return "Tarih seçilmedi";
    const { dateText, timeText } = formatIstanbulDateRange(
      startsAtIso,
      endsAtIso,
    );
    return `${dateText} · ${timeText} (İstanbul)`;
  }, [startsAtIso, endsAtIso]);

  const safeCoverUrl = useMemo(() => {
    const trimmed = coverImageUrl.trim();
    if (!trimmed) return null;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "http:" || parsed.protocol === "https:"
        ? trimmed
        : null;
    } catch {
      return null;
    }
  }, [coverImageUrl]);

  const selectedCommittee = committees.find((c) => c.id === committeeId);

  const buildInput = (): AdminEventCreateInput | null => {
    if (!startsAtIso) {
      setErrorMessage("Geçerli bir başlangıç tarihi ve saati seçin.");
      return null;
    }

    let parsedCapacity: number | undefined;
    if (capacityStr.trim() !== "") {
      const num = Number(capacityStr.trim());
      if (!Number.isInteger(num) || num < 1) {
        setErrorMessage("Kontenjan pozitif bir tam sayı olmalıdır.");
        return null;
      }
      parsedCapacity = num;
    }

    return {
      title: title.trim(),
      summary: summary.trim(),
      description: description.trim(),
      location: location.trim(),
      startsAt: startsAtIso,
      ...(endsAtIso ? { endsAt: endsAtIso } : {}),
      ...(parsedCapacity !== undefined ? { capacity: parsedCapacity } : {}),
      ...(committeeId ? { committeeId } : {}),
      ...(coverImageUrl.trim() ? { coverImageUrl: coverImageUrl.trim() } : {}),
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || isSubmitting) return;

    setErrorMessage(null);
    const input = buildInput();
    if (!input) return;

    const validationError = validateCreateEventInput(input);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      await createAdminEvent({
        role: session.user.role,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        input,
      });
      setIsDirty(false);
      router.push("/admin/events?created=1");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Etkinlik oluşturulurken bir hata oluştu.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (isDirty) {
              setLeaveDialogOpen(true);
            } else {
              router.push("/admin/events");
            }
          }}
          className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-3.5 py-2 text-xs font-medium text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
        >
          ← Etkinlik Yönetimine Dön
        </button>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-[12px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#FCA5A5]"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Ana Form Alanı (65–70%) */}
        <div className="space-y-6 lg:col-span-8">
          {/* BÖLÜM 01 — Temel Bilgiler */}
          <section className="space-y-4 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 sm:p-6">
            <h2 className="border-b border-[#1B2B43] pb-3 text-base font-semibold text-[#F5F9FF]">
              01 · Temel Bilgiler
            </h2>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="event-title-input"
                  className="font-medium text-[#A8B8CD]"
                >
                  Etkinlik Başlığı (3–160 karakter)
                </label>
                <span className="font-mono text-[#A8B8CD]">
                  {title.trim().length}/160
                </span>
              </div>
              <input
                id="event-title-input"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Örn: YYÜ Yapay Zekâ ve Web Hackathonu"
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="event-summary-input"
                  className="font-medium text-[#A8B8CD]"
                >
                  Kısa Açıklama (10–400 karakter)
                </label>
                <span className="font-mono text-[#A8B8CD]">
                  {summary.trim().length}/400
                </span>
              </div>
              <textarea
                id="event-summary-input"
                rows={2}
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Etkinliğin amacını ve hedef kitlesini özetleyin..."
                className="mt-1.5 w-full resize-none rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="event-description-input"
                  className="font-medium text-[#A8B8CD]"
                >
                  Detaylı Açıklama (En az 20 karakter)
                </label>
                <span className="font-mono text-[#A8B8CD]">
                  {description.trim().length} karakter
                </span>
              </div>
              <textarea
                id="event-description-input"
                rows={5}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Etkinlik programı, gereksinimler ve konuşmacı detaylarını yazın..."
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>
          </section>

          {/* BÖLÜM 02 — Tarih ve Konum */}
          <section className="space-y-4 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2B43] pb-3">
              <h2 className="text-base font-semibold text-[#F5F9FF]">
                02 · Tarih ve Konum
              </h2>
              <span className="font-mono text-[11px] text-[#2DD4BF]">
                Saat Dilimi: Europe/Istanbul (UTC+03:00)
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-start-date"
                  className="block text-xs font-medium text-[#A8B8CD]"
                >
                  Başlangıç Tarihi *
                </label>
                <input
                  id="event-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setIsDirty(true);
                  }}
                  className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="event-start-time"
                  className="block text-xs font-medium text-[#A8B8CD]"
                >
                  Başlangıç Saati *
                </label>
                <input
                  id="event-start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    setIsDirty(true);
                  }}
                  className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="event-end-date"
                  className="block text-xs font-medium text-[#A8B8CD]"
                >
                  Bitiş Tarihi (İsteğe bağlı)
                </label>
                <input
                  id="event-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setIsDirty(true);
                  }}
                  className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="event-end-time"
                  className="block text-xs font-medium text-[#A8B8CD]"
                >
                  Bitiş Saati (Bitiş tarihi seçiliyse)
                </label>
                <input
                  id="event-end-time"
                  type="time"
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    setIsDirty(true);
                  }}
                  className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="event-location-input"
                  className="font-medium text-[#A8B8CD]"
                >
                  Etkinlik Konumu (2–200 karakter)
                </label>
                <span className="font-mono text-[#A8B8CD]">
                  {location.trim().length}/200
                </span>
              </div>
              <input
                id="event-location-input"
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Örn: YYÜ Mühendislik Fakültesi Konferans Salonu"
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>
          </section>

          {/* BÖLÜM 03 — Organizasyon */}
          <section className="space-y-4 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 sm:p-6">
            <h2 className="border-b border-[#1B2B43] pb-3 text-base font-semibold text-[#F5F9FF]">
              03 · Organizasyon ve Görsel
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-committee-select"
                  className="block text-xs font-medium text-[#A8B8CD]"
                >
                  Sorumlu Komite (İsteğe bağlı)
                </label>
                <select
                  id="event-committee-select"
                  value={committeeId}
                  onChange={(e) => {
                    setCommitteeId(e.target.value);
                    setIsDirty(true);
                  }}
                  className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
                >
                  <option value="">Genel Topluluk Etkinliği</option>
                  {committees.map((committee) => (
                    <option key={committee.id} value={committee.id}>
                      {committee.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-capacity-input"
                  className="block text-xs font-medium text-[#A8B8CD]"
                >
                  Katılımcı Kapasitesi (İsteğe bağlı)
                </label>
                <input
                  id="event-capacity-input"
                  type="number"
                  min={1}
                  value={capacityStr}
                  onChange={(e) => {
                    setCapacityStr(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder="Örn: 50"
                  className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="event-cover-url"
                className="block text-xs font-medium text-[#A8B8CD]"
              >
                Kapak Görseli URL&apos;si (https:// — İsteğe bağlı)
              </label>
              <input
                id="event-cover-url"
                type="url"
                value={coverImageUrl}
                onChange={(e) => {
                  setCoverImageUrl(e.target.value);
                  setCoverImageError(false);
                  setIsDirty(true);
                }}
                placeholder="https://ornek.com/etkinlik-afisi.jpg"
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />

              {coverImageUrl.trim() && !safeCoverUrl ? (
                <p className="mt-1.5 text-xs text-[#FCA5A5]">
                  Yalnızca geçerli http:// veya https:// görsel bağlantıları
                  desteklenir.
                </p>
              ) : null}

              {safeCoverUrl ? (
                <div className="mt-3 space-y-2">
                  {coverImageError ? (
                    <div className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-4 text-center text-xs text-[#A8B8CD]">
                      Görsel önizlemesi yüklenemedi; URL&apos;yi kontrol edin.
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={safeCoverUrl}
                      alt="Etkinlik kapak önizlemesi"
                      onError={() => setCoverImageError(true)}
                      className="h-44 w-full rounded-[10px] border border-[#1B2B43] object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setCoverImageUrl("");
                      setCoverImageError(false);
                      setIsDirty(true);
                    }}
                    className="text-xs text-[#FCA5A5] hover:underline"
                  >
                    Kapak görselini kaldır
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        {/* Destekleyici Özet Kenar Çubuğu (30–35%) */}
        <aside className="lg:col-span-4">
          <div className="space-y-4 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 lg:sticky lg:top-[92px]">
            <div className="flex items-center justify-between border-b border-[#1B2B43] pb-3">
              <h2 className="text-sm font-semibold text-[#F5F9FF]">
                04 · İşlem Özeti
              </h2>
              <AdminStatusBadge label="Yaklaşan" tone="primary" />
            </div>

            <dl className="space-y-3 text-xs">
              <div>
                <dt className="text-[#A8B8CD]">Başlık</dt>
                <dd className="mt-0.5 font-medium text-[#F5F9FF]">
                  {title.trim() || "Henüz girilmedi"}
                </dd>
              </div>
              <div>
                <dt className="text-[#A8B8CD]">Tarih ve Saat</dt>
                <dd className="mt-0.5 font-medium text-[#F5F9FF]">
                  {formattedSummaryDate}
                </dd>
              </div>
              <div>
                <dt className="text-[#A8B8CD]">Konum</dt>
                <dd className="mt-0.5 font-medium text-[#F5F9FF]">
                  {location.trim() || "Henüz girilmedi"}
                </dd>
              </div>
              <div>
                <dt className="text-[#A8B8CD]">Kontenjan</dt>
                <dd className="mt-0.5 font-mono font-medium text-[#2DD4BF]">
                  {capacityStr.trim()
                    ? `${capacityStr.trim()} kişi`
                    : "Kontenjan belirtilmemiş"}
                </dd>
              </div>
              <div>
                <dt className="text-[#A8B8CD]">Komite</dt>
                <dd className="mt-0.5 font-medium text-[#F5F9FF]">
                  {selectedCommittee?.name ?? "Genel Topluluk Etkinliği"}
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5 border-t border-[#1B2B43] pt-4">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 py-2.5 text-sm font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039]"
              >
                Önizle
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF] disabled:opacity-60"
              >
                {isSubmitting ? "Oluşturuluyor..." : "Etkinliği Oluştur"}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isDirty) {
                    setLeaveDialogOpen(true);
                  } else {
                    router.push("/admin/events");
                  }
                }}
                className="w-full rounded-[10px] border border-[#1B2B43] bg-transparent px-4 py-2 text-xs font-medium text-[#A8B8CD] hover:text-[#F5F9FF]"
              >
                İptal
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Kaydedilmemiş Etkinlik Önizleme Penceresi */}
      {previewOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#02050B]/80 backdrop-blur-xs"
            onClick={() => setPreviewOpen(false)}
          />
          <div className="yyu-admin-dropdown relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[18px] border border-[#1B2B43] bg-[#0D192B] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#1B2B43] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <AdminStatusBadge label="Kaydedilmemiş Önizleme" tone="warning" />
                {selectedCommittee ? (
                  <AdminStatusBadge label={selectedCommittee.name} tone="accent" />
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Önizlemeyi kapat"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] text-[#A8B8CD] hover:text-[#F5F9FF]"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {safeCoverUrl && !coverImageError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={safeCoverUrl}
                  alt={title || "Etkinlik kapağı"}
                  className="h-52 w-full rounded-[12px] border border-[#1B2B43] object-cover"
                />
              ) : null}

              <h3
                id="event-preview-title"
                className="font-display text-2xl font-bold text-[#F5F9FF]"
              >
                {title.trim() || "Başlıksız Etkinlik"}
              </h3>

              <p className="text-sm leading-relaxed text-[#A8B8CD]">
                {summary.trim() || "Kısa açıklama henüz girilmedi."}
              </p>

              <div className="grid gap-3 rounded-[12px] border border-[#1B2B43] bg-[#081321] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#A8B8CD]">Tarih ve Saat:</span>
                  <p className="mt-0.5 font-medium text-[#F5F9FF]">
                    {formattedSummaryDate}
                  </p>
                </div>
                <div>
                  <span className="text-[#A8B8CD]">Konum:</span>
                  <p className="mt-0.5 flex items-center gap-1 font-medium text-[#F5F9FF]">
                    <MapPinIcon className="h-3.5 w-3.5 text-[#2DD4BF]" />
                    <span>{location.trim() || "Belirtilmedi"}</span>
                  </p>
                </div>
              </div>

              <div className="whitespace-pre-wrap rounded-[12px] border border-[#1B2B43] bg-[#081321]/60 p-4 text-sm leading-relaxed text-[#D0DCEB]">
                {description.trim() || "Detaylı açıklama henüz girilmedi."}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <AdminConfirmDialog
        open={leaveDialogOpen}
        title="Kaydedilmemiş Form Verileri"
        description="Etkinlik formunda kaydedilmemiş bilgiler var. Sayfadan ayrılmak istediğinize emin misiniz?"
        confirmLabel="Sayfadan Ayrıl"
        cancelLabel="Formda Kal"
        tone="danger"
        onConfirm={() => {
          setLeaveDialogOpen(false);
          router.push("/admin/events");
        }}
        onCancel={() => setLeaveDialogOpen(false)}
      />
    </form>
  );
}
