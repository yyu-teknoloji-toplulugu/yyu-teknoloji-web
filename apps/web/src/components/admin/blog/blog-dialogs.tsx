"use client";

import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";

interface PublishConfirmationDialogProps {
  open: boolean;
  articleTitle: string;
  loading: boolean;
  error: string | null;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function PublishConfirmationDialog({
  open,
  articleTitle,
  loading,
  error,
  onConfirm,
  onCancel,
}: PublishConfirmationDialogProps) {
  return (
    <AdminConfirmDialog
      open={open}
      title="Yazıyı Yayınla"
      description="Bu yazıyı yayınlamak istediğinize emin misiniz? Yayınlanan içerik ziyaretçiler tarafından görüntülenebilir."
      highlightText={articleTitle}
      confirmLabel="Yayınla"
      tone="primary"
      loading={loading}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}

interface DeleteArticleDialogProps {
  open: boolean;
  articleTitle: string;
  loading: boolean;
  error: string | null;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function DeleteArticleDialog({
  open,
  articleTitle,
  loading,
  error,
  onConfirm,
  onCancel,
}: DeleteArticleDialogProps) {
  return (
    <AdminConfirmDialog
      open={open}
      title="Yazıyı Sil"
      description="Bu yazıyı silmek istediğinize emin misiniz?"
      highlightText={articleTitle}
      confirmLabel="Yazıyı Sil"
      tone="danger"
      loading={loading}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
