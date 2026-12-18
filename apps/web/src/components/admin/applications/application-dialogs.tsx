"use client";

import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";
import type { AdminApplicationListItem } from "@/types/application-admin";

interface ReviewConfirmDialogProps {
  open: boolean;
  application: AdminApplicationListItem | null;
  reviewNote: string;
  loading: boolean;
  error: string | null;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function ApproveApplicationDialog({
  open,
  application,
  reviewNote,
  loading,
  error,
  onConfirm,
  onCancel,
}: ReviewConfirmDialogProps) {
  if (!application) return null;

  const typeLabel =
    application.type === "COMMITTEE" ? "Komite Başvurusu" : "Üyelik Başvurusu";

  return (
    <AdminConfirmDialog
      open={open}
      title="Başvuruyu Onayla"
      description="Bu başvuruyu onaylamak istediğinize emin misiniz? Karar veritabanına kaydedilecek ve işlem denetim kaydı oluşturulacaktır."
      highlightText={`${application.fullName} · ${typeLabel}${application.committee ? ` (${application.committee.name})` : ""}`}
      confirmLabel="Onayla"
      tone="primary"
      loading={loading}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {reviewNote.trim() ? (
        <div className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-xs text-[#A8B8CD]">
          <span className="font-semibold text-[#F5F9FF]">
            Değerlendirme Notu:
          </span>{" "}
          {reviewNote.trim()}
        </div>
      ) : null}
    </AdminConfirmDialog>
  );
}

export function RejectApplicationDialog({
  open,
  application,
  reviewNote,
  loading,
  error,
  onConfirm,
  onCancel,
}: ReviewConfirmDialogProps) {
  if (!application) return null;

  const typeLabel =
    application.type === "COMMITTEE" ? "Komite Başvurusu" : "Üyelik Başvurusu";

  return (
    <AdminConfirmDialog
      open={open}
      title="Başvuruyu Reddet"
      description="Bu başvuruyu reddetmek istediğinize emin misiniz? Karar veritabanına kaydedilecek ve işlem denetim kaydı oluşturulacaktır."
      highlightText={`${application.fullName} · ${typeLabel}${application.committee ? ` (${application.committee.name})` : ""}`}
      confirmLabel="Reddet"
      tone="danger"
      loading={loading}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {reviewNote.trim() ? (
        <div className="rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-xs text-[#A8B8CD]">
          <span className="font-semibold text-[#F5F9FF]">
            Değerlendirme Notu:
          </span>{" "}
          {reviewNote.trim()}
        </div>
      ) : null}
    </AdminConfirmDialog>
  );
}
