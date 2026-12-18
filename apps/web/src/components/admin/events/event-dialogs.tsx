"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";
import { CloseIcon } from "@/components/admin/admin-icons";
import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import type { EventStatus } from "@/types/event";
import type {
  AdminEventListItem,
  AdminEventUpdateInput,
} from "@/types/event-admin";

interface EventEditDialogProps {
  open: boolean;
  event: AdminEventListItem | null;
  loading: boolean;
  error: string | null;
  onSave: (input: AdminEventUpdateInput) => Promise<void>;
  onCancel: () => void;
}

export function EventEditDialog({
  open,
  event,
  loading,
  error,
  onSave,
  onCancel,
}: EventEditDialogProps) {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [capacityStr, setCapacityStr] = useState("");
  const [status, setStatus] = useState<EventStatus>("UPCOMING");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!event || !open) return;
    setTitle(event.title);
    setLocation(event.location);
    setCapacityStr(event.capacity !== null ? String(event.capacity) : "");
    setStatus(event.status);
    setSummary("");
    setDescription("");
    setLocalError(null);
  }, [event, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, loading, onCancel]);

  if (!open || !event) return null;

  const parsedCap = capacityStr.trim()
    ? Number.parseInt(capacityStr.trim(), 10)
    : undefined;
  const capacityBelowRegistrations =
    parsedCap !== undefined &&
    !Number.isNaN(parsedCap) &&
    parsedCap < event._count.registrations;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const patch: AdminEventUpdateInput = {};
    if (title.trim() !== event.title) patch.title = title.trim();
    if (location.trim() !== event.location) patch.location = location.trim();
    if (status !== event.status) patch.status = status;

    if (capacityStr.trim() !== "") {
      if (
        Number.isNaN(parsedCap) ||
        !Number.isInteger(parsedCap) ||
        (parsedCap ?? 0) < 1
      ) {
        setLocalError("Kontenjan pozitif bir tam sayı olmalıdır.");
        return;
      }
      if (parsedCap !== event.capacity) {
        patch.capacity = parsedCap;
      }
    }

    if (summary.trim()) patch.summary = summary.trim();
    if (description.trim()) patch.description = description.trim();

    if (Object.keys(patch).length === 0) {
      setLocalError("Herhangi bir değişiklik yapılmadı.");
      return;
    }

    await onSave(patch);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-edit-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#02050B]/80 backdrop-blur-xs"
        onClick={() => {
          if (!loading) onCancel();
        }}
      />
      <div className="yyu-admin-dropdown relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#1B2B43] pb-3.5">
          <div>
            <h2
              id="event-edit-dialog-title"
              className="font-display text-lg font-bold text-[#F5F9FF]"
            >
              Etkinliği Düzenle
            </h2>
            <p className="mt-0.5 text-xs text-[#A8B8CD]">
              Yalnızca değiştirilen alanlar güvenli kısmi güncelleme (PATCH) ile
              gönderilir.
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-xs text-[#A8B8CD]">
            Backend sözleşmesi gereği tarih/saat, komite ve kapak görseli
            düzenleme uç noktasında desteklenmediği için salt okunurdur.
          </div>

          <div>
            <label
              htmlFor="edit-event-title"
              className="block text-xs font-medium text-[#A8B8CD]"
            >
              Etkinlik Başlığı
            </label>
            <input
              id="edit-event-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-event-location"
                className="block text-xs font-medium text-[#A8B8CD]"
              >
                Konum
              </label>
              <input
                id="edit-event-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-event-capacity"
                className="block text-xs font-medium text-[#A8B8CD]"
              >
                Kontenjan (Mevcut kayıt: {event._count.registrations})
              </label>
              <input
                id="edit-event-capacity"
                type="number"
                min={1}
                value={capacityStr}
                onChange={(e) => setCapacityStr(e.target.value)}
                placeholder="Boş bırakılabilir"
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
              />
            </div>
          </div>

          {capacityBelowRegistrations ? (
            <div className="rounded-[10px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3.5 py-2 text-xs text-[#FCD34D]">
              Uyarı: Girilen kontenjan mevcut kayıt sayısının (
              {event._count.registrations}) altındadır. Mevcut katılımcı
              kayıtları otomatik silinmez.
            </div>
          ) : null}

          <div>
            <label
              htmlFor="edit-event-status"
              className="block text-xs font-medium text-[#A8B8CD]"
            >
              Etkinlik Durumu
            </label>
            <select
              id="edit-event-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as EventStatus)}
              className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
            >
              <option value="UPCOMING">Yaklaşan</option>
              <option value="ONGOING">Devam Ediyor</option>
              <option value="COMPLETED">Tamamlandı</option>
              <option value="CANCELLED">İptal Edildi</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-event-summary"
              className="block text-xs font-medium text-[#A8B8CD]"
            >
              Yeni Kısa Açıklama (isteğe bağlı — boş bırakılırsa mevcut korunur)
            </label>
            <textarea
              id="edit-event-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Değiştirmek istemiyorsanız boş bırakın"
              className="mt-1.5 w-full resize-none rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-event-description"
              className="block text-xs font-medium text-[#A8B8CD]"
            >
              Yeni Detaylı Açıklama (isteğe bağlı — boş bırakılırsa mevcut
              korunur)
            </label>
            <textarea
              id="edit-event-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Değiştirmek istemiyorsanız boş bırakın"
              className="mt-1.5 w-full resize-none rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
            />
          </div>

          {localError || error ? (
            <div
              role="alert"
              className="rounded-[10px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2 text-xs text-[#FCA5A5]"
            >
              {localError ?? error}
            </div>
          ) : null}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 py-2 text-sm font-medium text-[#F5F9FF] hover:border-[#304968]"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-[10px] bg-[#2878FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#438AFF] disabled:opacity-60"
            >
              {loading ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CancelEventDialogProps {
  open: boolean;
  eventTitle: string;
  loading: boolean;
  error: string | null;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function CancelEventDialog({
  open,
  eventTitle,
  loading,
  error,
  onConfirm,
  onCancel,
}: CancelEventDialogProps) {
  return (
    <AdminConfirmDialog
      open={open}
      title="Etkinliği İptal Et"
      description="Bu etkinliği iptal etmek istediğinize emin misiniz? Katılımcı kayıtları otomatik olarak silinmez, etkinlik durumu 'İptal Edildi' olarak güncellenir."
      highlightText={eventTitle}
      confirmLabel="Etkinliği İptal Et"
      tone="danger"
      loading={loading}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}

interface DeleteEventDialogProps {
  open: boolean;
  event: AdminEventListItem | null;
  loading: boolean;
  error: string | null;
  onConfirm: () => Promise<void>;
  onRequestCancelInstead: (event: AdminEventListItem) => void;
  onCancel: () => void;
}

export function DeleteEventDialog({
  open,
  event,
  loading,
  error,
  onConfirm,
  onRequestCancelInstead,
  onCancel,
}: DeleteEventDialogProps) {
  const [confirmTitleInput, setConfirmTitleInput] = useState("");
  const [validationErr, setValidationErr] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setConfirmTitleInput("");
      setValidationErr(null);
    }
  }, [open, event?.id]);

  if (!event) return null;

  const hasRegistrations = event._count.registrations > 0;
  const { dateText, timeText } = formatIstanbulDateRange(
    event.startsAt,
    event.endsAt,
  );

  const handleConfirm = async () => {
    if (hasRegistrations && confirmTitleInput.trim() !== event.title) {
      setValidationErr(
        "Silme işlemini onaylamak için etkinlik başlığını eksiksiz yazın.",
      );
      return;
    }
    setValidationErr(null);
    await onConfirm();
  };

  return (
    <AdminConfirmDialog
      open={open}
      title="Etkinliği Sil"
      description="Bu etkinlik silindiğinde bağlı katılımcı kayıtları ve QR bilet bilgileri de silinebilir. Bu işlem geri alınamaz."
      highlightText={`${event.title} · ${dateText} (${timeText}) · ${event._count.registrations} kayıt`}
      confirmLabel="Etkinliği Kalıcı Olarak Sil"
      tone="danger"
      loading={loading}
      error={validationErr ?? error}
      onConfirm={handleConfirm}
      onCancel={onCancel}
    >
      <div className="space-y-3">
        {hasRegistrations ? (
          <div>
            <label
              htmlFor="delete-event-confirm-input"
              className="block text-xs font-medium text-[#FCA5A5]"
            >
              Onay için etkinlik başlığını yazın:{" "}
              <strong className="text-[#F5F9FF]">{event.title}</strong>
            </label>
            <input
              id="delete-event-confirm-input"
              type="text"
              value={confirmTitleInput}
              onChange={(e) => setConfirmTitleInput(e.target.value)}
              placeholder={event.title}
              className="mt-1.5 w-full rounded-[10px] border border-[#EF4444]/40 bg-[#081321] px-3 py-2 text-sm text-[#F5F9FF] focus:border-[#EF4444] focus:outline-none"
            />
          </div>
        ) : null}

        {event.status !== "CANCELLED" ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => onRequestCancelInstead(event)}
            className="text-xs font-medium text-[#2DD4BF] hover:underline"
          >
            Kalıcı silmek yerine etkinliği &quot;İptal Edildi&quot; durumuna
            al →
          </button>
        ) : null}
      </div>
    </AdminConfirmDialog>
  );
}
