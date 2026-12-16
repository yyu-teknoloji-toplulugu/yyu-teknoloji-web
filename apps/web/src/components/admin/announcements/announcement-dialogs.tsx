"use client";

import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";
import { PinIcon } from "@/components/admin/admin-icons";
import type { AdminAnnouncementListItem } from "@/types/announcement-admin";

interface PublishAnnouncementDialogProps {
  open: boolean;
  title: string;
  isPinned: boolean;
  loading: boolean;
  error: string | null;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function PublishAnnouncementDialog({
  open,
  title,
  isPinned,
  loading,
  error,
  onConfirm,
  onCancel,
}: PublishAnnouncementDialogProps) {
  return (
    <AdminConfirmDialog
      open={open}
      title="Duyuruyu Yayınla"
      description="Bu duyuruyu yayınlamak istediğinize emin misiniz?"
      highlightText={title}
      confirmLabel="Yayınla"
      tone="primary"
      loading={loading}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-[#A8B8CD]">
          <span>Sabitleme Durumu:</span>
          <span className="font-semibold text-[#F5F9FF]">
            {isPinned ? "Sabitlenmiş (Üst sırada)" : "Normal"}
          </span>
        </div>
        <div className="rounded-[10px] border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3 py-2 text-[#FCD34D]">
          Yayınlanan duyurular şu anda düzenlenememektedir. Lütfen içeriği
          kontrol edin.
        </div>
      </div>
    </AdminConfirmDialog>
  );
}

interface DeleteAnnouncementDialogProps {
  open: boolean;
  announcement: AdminAnnouncementListItem | null;
  loading: boolean;
  error: string | null;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function DeleteAnnouncementDialog({
  open,
  announcement,
  loading,
  error,
  onConfirm,
  onCancel,
}: DeleteAnnouncementDialogProps) {
  if (!announcement) return null;

  return (
    <AdminConfirmDialog
      open={open}
      title="Duyuruyu Sil"
      description="Bu duyuruyu silmek istediğinize emin misiniz? Bu işlem kalıcıdır ve geri alınamaz."
      highlightText={announcement.title}
      confirmLabel="Duyuruyu Sil"
      tone="danger"
      loading={loading}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {announcement.isPinned ? (
        <div className="flex items-center gap-2 rounded-[10px] border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-2 text-xs font-medium text-[#FCD34D]">
          <PinIcon className="h-4 w-4 shrink-0" />
          <span>Bu duyuru sabitlenmiş durumdadır.</span>
        </div>
      ) : null}
    </AdminConfirmDialog>
  );
}
