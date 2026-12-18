"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/admin/admin-icons";
import { hasPermission } from "@/lib/admin/permissions";
import type { UserRole } from "@/types/admin";
import type {
  AdminApplicationListItem,
  ApplicationDecision,
} from "@/types/application-admin";
import {
  ApplicationStatusBadge,
  ApplicationTypeBadge,
} from "./application-badges";
import {
  ApproveApplicationDialog,
  RejectApplicationDialog,
} from "./application-dialogs";

function getInitials(fullName: string): string {
  const parts = fullName.split(" ").filter(Boolean);
  if (parts.length === 0) return "ÜY";
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

function formatIstanbulDateTime(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

interface ApplicationDetailDrawerProps {
  application: AdminApplicationListItem | null;
  role: UserRole;
  submitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onReviewSubmit: (
    applicationId: string,
    decision: ApplicationDecision,
    reviewNote: string,
  ) => Promise<void>;
}

export function ApplicationDetailDrawer({
  application,
  role,
  submitting,
  submitError,
  onClose,
  onReviewSubmit,
}: ApplicationDetailDrawerProps) {
  const [reviewNote, setReviewNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [confirmMode, setConfirmMode] = useState<ApplicationDecision | null>(
    null,
  );
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const applicationId = application?.id ?? null;

  useEffect(() => {
    if (!applicationId) return;
    setReviewNote("");
    setNoteError(null);
    setConfirmMode(null);
    closeButtonRef.current?.focus();
  }, [applicationId]);

  useEffect(() => {
    if (!application) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !confirmMode && !submitting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [application, confirmMode, submitting, onClose]);

  if (!application) return null;

  const canReview =
    hasPermission(role, "applications:review") &&
    application.status === "PENDING";

  const trimmedLength = reviewNote.trim().length;

  const openConfirm = (decision: ApplicationDecision) => {
    if (trimmedLength > 500) {
      setNoteError("Değerlendirme notu en fazla 500 karakter olabilir.");
      return;
    }
    setNoteError(null);
    setConfirmMode(decision);
  };

  const handleConfirmDecision = async () => {
    if (!confirmMode) return;
    await onReviewSubmit(application.id, confirmMode, reviewNote.trim());
    setConfirmMode(null);
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-drawer-title"
        className="fixed inset-0 z-40 flex justify-end"
      >
        <div
          className="fixed inset-0 bg-[#02050B]/80 backdrop-blur-xs transition-opacity duration-200"
          onClick={() => {
            if (!submitting) onClose();
          }}
        />

        <aside className="relative z-10 flex h-full w-full flex-col border-l border-[#1B2B43] bg-[#080F1D] text-[#F5F9FF] shadow-2xl sm:w-[520px]">
          {/* Üst Sabit Başlık */}
          <div className="flex items-center justify-between gap-3 border-b border-[#1B2B43] bg-[#091321] px-5 py-4">
            <h2
              id="application-drawer-title"
              className="font-display text-base font-bold text-[#F5F9FF]"
            >
              Başvuru Detayı
            </h2>
            <button
              ref={closeButtonRef}
              type="button"
              disabled={submitting}
              onClick={onClose}
              aria-label="Detay çekmecesini kapat"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF] disabled:opacity-50"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Kaydırılabilir İçerik */}
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            {/* BÖLÜM 01 — BAŞVURU SAHİBİ BAŞLIĞI */}
            <section className="flex items-start gap-4 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#2878FF]/40 bg-[#081321] font-mono text-sm font-bold text-[#2DD4BF]"
              >
                {getInitials(application.fullName)}
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <h3 className="break-words font-display text-lg font-bold text-[#F5F9FF]">
                  {application.fullName}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <ApplicationTypeBadge type={application.type} />
                  <ApplicationStatusBadge status={application.status} />
                </div>
                <p className="font-mono text-xs text-[#A8B8CD]">
                  Başvuru: {formatIstanbulDateTime(application.createdAt)}
                </p>
              </div>
            </section>

            {/* BÖLÜM 02 — BAŞVURU BİLGİLERİ */}
            <section className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
              <h4 className="border-b border-[#1B2B43] pb-2 text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
                Başvuru Bilgileri
              </h4>
              <dl className="grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[#A8B8CD]">Bölüm</dt>
                  <dd className="mt-0.5 font-medium text-[#F5F9FF]">
                    {application.department}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#A8B8CD]">Sınıf</dt>
                  <dd className="mt-0.5 font-medium text-[#F5F9FF]">
                    {application.grade}
                  </dd>
                </div>
                {application.committee ? (
                  <div className="sm:col-span-2">
                    <dt className="text-[#A8B8CD]">Talep Edilen Komite</dt>
                    <dd className="mt-0.5 font-medium text-[#2DD4BF]">
                      {application.committee.name}
                    </dd>
                  </div>
                ) : null}
                {application.email ? (
                  <div className="sm:col-span-2">
                    <dt className="text-[#A8B8CD]">E-posta Adresi</dt>
                    <dd className="mt-0.5 break-all font-mono text-[#F5F9FF]">
                      {application.email}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </section>

            {/* BÖLÜM 03 — BAŞVURU MOTİVASYONU */}
            <section className="space-y-2.5 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
              <h4 className="border-b border-[#1B2B43] pb-2 text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
                Başvuru Motivasyonu
              </h4>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#D0DCEB]">
                {application.motivation}
              </p>
            </section>

            {/* BÖLÜM 04 — MEVCUT DEĞERLENDİRME BİLGİSİ */}
            {application.status !== "PENDING" || application.reviewNote ? (
              <section className="space-y-2.5 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
                <div className="flex items-center justify-between border-b border-[#1B2B43] pb-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A8B8CD]">
                    Değerlendirme Durumu
                  </h4>
                  <ApplicationStatusBadge status={application.status} />
                </div>
                <p className="whitespace-pre-wrap break-words text-sm text-[#D0DCEB]">
                  {application.reviewNote ||
                    "Değerlendirme notu eklenmemiş."}
                </p>
                <p className="text-[11px] text-[#A8B8CD]">
                  Daha önce değerlendirilen başvurular salt okunur olarak
                  görüntülenir.
                </p>
              </section>
            ) : null}

            {/* BÖLÜM 05 — DEĞERLENDİRME FORMU (Yalnızca Yetkili ve Beklemede) */}
            {canReview ? (
              <section className="space-y-3 rounded-[14px] border border-[#1B2B43] bg-[#0D192B] p-4">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="application-review-note"
                    className="font-semibold uppercase tracking-wider text-[#A8B8CD]"
                  >
                    Değerlendirme Notu
                  </label>
                  <span
                    className={
                      trimmedLength > 500
                        ? "font-mono font-semibold text-[#FCA5A5]"
                        : "font-mono text-[#A8B8CD]"
                    }
                  >
                    {trimmedLength} / 500
                  </span>
                </div>
                <textarea
                  id="application-review-note"
                  rows={4}
                  value={reviewNote}
                  onChange={(e) => {
                    setReviewNote(e.target.value);
                    if (noteError) setNoteError(null);
                  }}
                  placeholder="Değerlendirme notunuzu yazın..."
                  className="w-full resize-none rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
                />
                {noteError || submitError ? (
                  <div
                    role="alert"
                    className="rounded-[10px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]"
                  >
                    {noteError ?? submitError}
                  </div>
                ) : null}
              </section>
            ) : null}
          </div>

          {/* Alt Sabit İşlem Çubuğu */}
          {canReview ? (
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#1B2B43] bg-[#091321] px-5 py-4">
              <button
                type="button"
                disabled={submitting}
                onClick={() => openConfirm("REJECTED")}
                className="flex-1 rounded-[10px] border border-[#EF4444]/40 bg-[#EF4444]/15 px-4 py-2.5 text-sm font-semibold text-[#FCA5A5] transition-colors duration-150 hover:bg-[#EF4444]/25 disabled:opacity-50 sm:flex-initial"
              >
                Başvuruyu Reddet
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => openConfirm("APPROVED")}
                className="flex-1 rounded-[10px] bg-[#22C55E] px-4 py-2.5 text-sm font-semibold text-[#04120A] transition-colors duration-150 hover:bg-[#4ADE80] disabled:opacity-50 sm:flex-initial"
              >
                Başvuruyu Onayla
              </button>
            </div>
          ) : null}
        </aside>
      </div>

      <ApproveApplicationDialog
        open={confirmMode === "APPROVED"}
        application={application}
        reviewNote={reviewNote}
        loading={submitting}
        error={submitError}
        onConfirm={handleConfirmDecision}
        onCancel={() => {
          if (!submitting) setConfirmMode(null);
        }}
      />

      <RejectApplicationDialog
        open={confirmMode === "REJECTED"}
        application={application}
        reviewNote={reviewNote}
        loading={submitting}
        error={submitError}
        onConfirm={handleConfirmDecision}
        onCancel={() => {
          if (!submitting) setConfirmMode(null);
        }}
      />
    </>
  );
}
