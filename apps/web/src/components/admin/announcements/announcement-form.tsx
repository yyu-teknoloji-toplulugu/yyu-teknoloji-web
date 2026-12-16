"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";
import { MegaphoneIcon } from "@/components/admin/admin-icons";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  createAdminAnnouncement,
  validateCreateAnnouncementInput,
} from "@/lib/api/admin-announcements";
import { cn } from "@/lib/cn";
import { PublishAnnouncementDialog } from "./announcement-dialogs";
import { AnnouncementPinnedBadge } from "./announcement-pinned-badge";

export function AnnouncementForm() {
  const router = useRouter();
  const { session } = useAdminAuth();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  const [isDirty, setIsDirty] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const wordCount = useMemo(() => {
    const trimmed = content.trim();
    return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  }, [content]);

  const handleOpenPublishDialog = () => {
    setErrorMessage(null);
    const validationError = validateCreateAnnouncementInput({
      title,
      content,
      isPinned,
    });
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    setPublishDialogOpen(true);
  };

  const handleConfirmPublish = async () => {
    if (!session || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await createAdminAnnouncement({
        role: session.user.role,
        userId: session.user.id,
        fullName: session.user.fullName,
        isDemo: session.isDemo,
        accessToken: session.accessToken,
        input: {
          title,
          content,
          isPinned,
        },
      });
      setIsDirty(false);
      setPublishDialogOpen(false);
      router.push("/admin/announcements?published=1");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Duyuru yayınlanamadı.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (isDirty) {
              setLeaveDialogOpen(true);
            } else {
              router.push("/admin/announcements");
            }
          }}
          className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-3.5 py-2 text-xs font-medium text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
        >
          ← Duyuru Yönetimine Dön
        </button>

        {/* Mobil Sekme Seçici */}
        <div
          role="tablist"
          aria-label="Duyuru görünümü"
          className="inline-flex rounded-[10px] border border-[#1B2B43] bg-[#0D192B] p-1 lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "edit"}
            onClick={() => setMobileTab("edit")}
            className={cn(
              "rounded-md px-3 py-1 text-xs font-medium",
              mobileTab === "edit"
                ? "bg-[#2878FF] text-white"
                : "text-[#A8B8CD]",
            )}
          >
            Düzenle
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "preview"}
            onClick={() => setMobileTab("preview")}
            className={cn(
              "rounded-md px-3 py-1 text-xs font-medium",
              mobileTab === "preview"
                ? "bg-[#2878FF] text-white"
                : "text-[#A8B8CD]",
            )}
          >
            Önizleme
          </button>
        </div>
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
        {/* Sol Sütun — Duyuru Editörü */}
        <div
          className={cn(
            "space-y-5 lg:col-span-7",
            mobileTab === "preview" && "hidden lg:block",
          )}
        >
          <section className="space-y-5 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="announcement-title-input"
                  className="font-medium text-[#A8B8CD]"
                >
                  Duyuru Başlığı (3–160 karakter)
                </label>
                <span className="font-mono text-[#A8B8CD]">
                  {title.trim().length} / 160
                </span>
              </div>
              <input
                id="announcement-title-input"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Örn: Güz Dönemi Komite Başvuruları Başladı!"
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 py-3 font-display text-lg font-semibold text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="announcement-content-input"
                  className="font-medium text-[#A8B8CD]"
                >
                  Duyuru İçeriği (Düz metin, en az 10 karakter)
                </label>
                <span className="font-mono text-[#A8B8CD]">
                  {content.trim().length} karakter · {wordCount} kelime
                </span>
              </div>
              <textarea
                id="announcement-content-input"
                rows={9}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Duyuru içeriğinizi buraya yazın..."
                className="mt-1.5 min-h-[220px] w-full resize-y rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 py-3 text-sm leading-relaxed text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            {/* Sabitleme Anahtarı */}
            <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#1B2B43] bg-[#081321] p-4">
              <div>
                <p
                  id="pin-toggle-label"
                  className="text-sm font-medium text-[#F5F9FF]"
                >
                  Duyuruyu Sabitle
                </p>
                <p
                  id="pin-toggle-desc"
                  className="mt-0.5 text-xs text-[#A8B8CD]"
                >
                  Bu duyuru, duyuru listesinin üst sıralarında gösterilir.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isPinned}
                aria-labelledby="pin-toggle-label"
                aria-describedby="pin-toggle-desc"
                onClick={() => {
                  setIsPinned((prev) => !prev);
                  setIsDirty(true);
                }}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2878FF]",
                  isPinned
                    ? "border-[#F59E0B] bg-[#F59E0B]"
                    : "border-[#304968] bg-[#112039]",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200",
                    isPinned ? "translate-x-6" : "translate-x-1",
                  )}
                />
              </button>
            </div>
          </section>
        </div>

        {/* Sağ Sütun — Canlı Önizleme & Yayınlama Kontrolleri */}
        <aside
          className={cn(
            "space-y-5 lg:col-span-5",
            mobileTab === "edit" && "hidden lg:block",
          )}
        >
          <section className="space-y-4 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#1B2B43] pb-3">
              <h2 className="text-sm font-semibold text-[#F5F9FF]">
                Canlı Önizleme
              </h2>
              <AdminStatusBadge label="Taslak Önizleme" tone="accent" />
            </div>

            <article
              className={cn(
                "space-y-3 rounded-[14px] border bg-[#081321] p-4",
                isPinned ? "border-[#F59E0B]/45" : "border-[#1B2B43]",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2DD4BF]">
                  <MegaphoneIcon className="h-3.5 w-3.5" />
                  <span>Topluluk Duyurusu</span>
                </span>
                <AnnouncementPinnedBadge isPinned={isPinned} />
              </div>

              <h3 className="break-words font-display text-lg font-bold text-[#F5F9FF]">
                {title.trim() || "Duyuru başlığı burada görünecek"}
              </h3>

              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#D0DCEB]">
                {content.trim() ||
                  "Duyuru metninizi yazdıkça canlı önizleme burada güncellenir."}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1B2B43] pt-3 text-[11px] text-[#A8B8CD]">
                <span>Yayınlayan: {session?.user.fullName ?? "Yönetici"}</span>
                <span>Önizleme Tarihi: Şimdi</span>
              </div>
            </article>

            <div className="space-y-2.5 border-t border-[#1B2B43] pt-4">
              <button
                type="button"
                onClick={handleOpenPublishDialog}
                disabled={isSubmitting}
                className="w-full rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF] disabled:opacity-60"
              >
                Duyuruyu Yayınla
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isDirty) {
                    setLeaveDialogOpen(true);
                  } else {
                    router.push("/admin/announcements");
                  }
                }}
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 py-2 text-xs font-medium text-[#A8B8CD] hover:border-[#304968] hover:text-[#F5F9FF]"
              >
                Vazgeç
              </button>
            </div>
          </section>
        </aside>
      </div>

      <PublishAnnouncementDialog
        open={publishDialogOpen}
        title={title.trim()}
        isPinned={isPinned}
        loading={isSubmitting}
        error={errorMessage}
        onConfirm={handleConfirmPublish}
        onCancel={() => {
          if (!isSubmitting) setPublishDialogOpen(false);
        }}
      />

      <AdminConfirmDialog
        open={leaveDialogOpen}
        title="Kaydedilmemiş Duyuru"
        description="Yayınlanmamış duyuru içeriğiniz var. Sayfadan ayrılmak istediğinize emin misiniz?"
        confirmLabel="Sayfadan Ayrıl"
        cancelLabel="Düzenlemeye Devam Et"
        tone="danger"
        onConfirm={() => {
          setLeaveDialogOpen(false);
          router.push("/admin/announcements");
        }}
        onCancel={() => setLeaveDialogOpen(false)}
      />
    </div>
  );
}
