"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { hasPermission } from "@/lib/admin/permissions";
import {
  calculateBlogReadingStats,
  createAdminBlogPost,
  listAdminBlogCategories,
  slugifyTrPreview,
  updateAdminBlogPost,
} from "@/lib/api/blog-admin";
import type { BlogPostStatus } from "@/types/admin";
import type {
  AdminBlogPostDetail,
  BlogCategoryOption,
} from "@/types/blog-admin";
import { PublishConfirmationDialog } from "./blog-dialogs";
import { BlogStatusBadge } from "./blog-status-badge";
import { MarkdownEditor } from "./markdown-editor";

type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

interface BlogEditorProps {
  mode: "create" | "edit";
  initialPost?: AdminBlogPostDetail | null;
}

export function BlogEditor({ mode, initialPost }: BlogEditorProps) {
  const router = useRouter();
  const { session } = useAdminAuth();

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [contentMd, setContentMd] = useState(initialPost?.contentMd ?? "");
  const [categoryId, setCategoryId] = useState<string>(
    initialPost?.category?.id ?? "",
  );
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialPost?.coverImageUrl ?? "",
  );
  const [categories, setCategories] = useState<BlogCategoryOption[]>([]);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [currentPost, setCurrentPost] = useState<AdminBlogPostDetail | null>(
    initialPost ?? null,
  );

  const isDemo = session?.isDemo ?? false;
  const role = session?.user.role;
  const canPublish = hasPermission(role, "blog:publish");
  const isDirty = saveStatus === "dirty";

  useEffect(() => {
    let active = true;
    listAdminBlogCategories(isDemo).then((items) => {
      if (active) setCategories(items);
    });
    return () => {
      active = false;
    };
  }, [isDemo]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const deferredContentMd = useDeferredValue(contentMd);

  const readingStats = useMemo(
    () => calculateBlogReadingStats(deferredContentMd),
    [deferredContentMd],
  );

  const previewSlug = useMemo(() => {
    if (currentPost?.slug) return currentPost.slug;
    const base = slugifyTrPreview(title);
    return base ? `${base}-...` : "yazi-basligi-...";
  }, [currentPost?.slug, title]);

  const markDirty = () => {
    if (saveStatus !== "saving") {
      setSaveStatus("dirty");
    }
  };

  const handlePersist = useCallback(
    async (targetStatus?: BlogPostStatus) => {
      if (!session || saveStatus === "saving") return;

      setSaveStatus("saving");
      setErrorMessage(null);

      try {
        if (mode === "create" && !currentPost) {
          const created = await createAdminBlogPost({
            role: session.user.role,
            userId: session.user.id,
            fullName: session.user.fullName,
            isDemo: session.isDemo,
            accessToken: session.accessToken,
            input: {
              title,
              excerpt,
              contentMd,
              categoryId: categoryId || null,
              coverImageUrl: coverImageUrl.trim() || null,
              status: targetStatus ?? "DRAFT",
            },
          });
          setCurrentPost(created);
          setSaveStatus("saved");
          setPublishDialogOpen(false);
          router.replace(`/admin/blog/${created.id}/edit`);
          return;
        }

        if (!currentPost) return;

        const updated = await updateAdminBlogPost({
          id: currentPost.id,
          role: session.user.role,
          userId: session.user.id,
          isDemo: session.isDemo,
          accessToken: session.accessToken,
          input: {
            title,
            excerpt,
            contentMd,
            categoryId: categoryId || null,
            coverImageUrl: coverImageUrl.trim() || null,
            ...(targetStatus ? { status: targetStatus } : {}),
          },
        });
        setCurrentPost(updated);
        setSaveStatus("saved");
        setPublishDialogOpen(false);
      } catch (err) {
        setSaveStatus("error");
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Yazı kaydedilirken bir hata oluştu.",
        );
      }
    },
    [
      session,
      saveStatus,
      mode,
      currentPost,
      title,
      excerpt,
      contentMd,
      categoryId,
      coverImageUrl,
      router,
    ],
  );

  const safeCoverPreview = useMemo(() => {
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

  const currentStatus: BlogPostStatus = currentPost?.status ?? "DRAFT";

  const saveLabel =
    saveStatus === "dirty"
      ? "Kaydedilmemiş değişiklikler"
      : saveStatus === "saving"
        ? "Kaydediliyor..."
        : saveStatus === "saved"
          ? "Kaydedildi"
          : saveStatus === "error"
            ? "Kaydetme başarısız"
            : "Hazır";

  return (
    <div className="space-y-6">
      {/* Üst Geri Dönüş ve Kaydetme Durumu */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (isDirty) {
              setLeaveDialogOpen(true);
            } else {
              router.push("/admin/blog");
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-3.5 py-2 text-xs font-medium text-[#A8B8CD] transition-colors duration-150 hover:border-[#304968] hover:text-[#F5F9FF]"
        >
          ← Blog Yönetimine Dön
        </button>

        <div className="flex items-center gap-3">
          <span
            role="status"
            aria-live="polite"
            className="font-mono text-xs text-[#A8B8CD]"
          >
            {saveLabel}
          </span>
          {currentPost ? (
            <Link
              href={`/admin/blog/${currentPost.id}/preview`}
              className="rounded-[10px] border border-[#1B2B43] bg-[#0D192B] px-3 py-1.5 text-xs font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968]"
            >
              Tam Önizleme
            </Link>
          ) : null}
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

      {/* 70% İçerik + 30% Yayınlama Kenar Çubuğu */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <div className="space-y-4 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5">
            <div>
              <label
                htmlFor="article-title-input"
                className="block text-xs font-medium text-[#A8B8CD]"
              >
                Yazı Başlığı
              </label>
              <input
                id="article-title-input"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  markDirty();
                }}
                placeholder="Yazı başlığını girin..."
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 py-3 font-display text-lg font-semibold text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="article-excerpt-input"
                className="block text-xs font-medium text-[#A8B8CD]"
              >
                Kısa Özet (10–400 karakter)
              </label>
              <textarea
                id="article-excerpt-input"
                rows={2}
                value={excerpt}
                onChange={(e) => {
                  setExcerpt(e.target.value);
                  markDirty();
                }}
                placeholder="Yazının kısa özetini ve ana fikrini girin..."
                className="mt-1.5 w-full resize-none rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3.5 py-2.5 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
            </div>
          </div>

          <MarkdownEditor
            value={contentMd}
            onChange={(nextVal) => {
              setContentMd(nextVal);
              markDirty();
            }}
            onShortcutSave={() => handlePersist()}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#1B2B43] bg-[#0D192B] px-4 py-2.5 text-xs text-[#A8B8CD]">
            <span className="font-mono">
              {readingStats.wordCount.toLocaleString("tr-TR")} kelime ·{" "}
              {readingStats.charCount.toLocaleString("tr-TR")} karakter ·{" "}
              {readingStats.readingTimeMinutes} dk okuma (tahmini)
            </span>
            <span>Ctrl/Cmd + S ile taslağı kaydedebilirsiniz</span>
          </div>
        </div>

        {/* Yayınlama ve Meta Veri Kenar Çubuğu */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="space-y-5 rounded-[16px] border border-[#1B2B43] bg-[#0D192B] p-5 lg:sticky lg:top-[92px]">
            <div className="flex items-center justify-between border-b border-[#1B2B43] pb-3.5">
              <h2 className="text-sm font-semibold text-[#F5F9FF]">
                Yayınlama Ayarları
              </h2>
              <BlogStatusBadge status={currentStatus} />
            </div>

            <div>
              <p className="text-xs font-medium text-[#A8B8CD]">
                URL Kısa Adı (Slug — Sunucu Üretimi)
              </p>
              <p className="mt-1.5 truncate rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 font-mono text-xs text-[#2DD4BF]">
                /{previewSlug}
              </p>
            </div>

            <div>
              <label
                htmlFor="article-category-select"
                className="block text-xs font-medium text-[#A8B8CD]"
              >
                Kategori
              </label>
              <select
                id="article-category-select"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  markDirty();
                }}
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-sm text-[#F5F9FF] focus:border-[#2878FF] focus:outline-none"
              >
                <option value="">Kategori seçin (isteğe bağlı)</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="article-cover-url"
                className="block text-xs font-medium text-[#A8B8CD]"
              >
                Kapak Görseli URL&apos;si (https://)
              </label>
              <input
                id="article-cover-url"
                type="url"
                value={coverImageUrl}
                onChange={(e) => {
                  setCoverImageUrl(e.target.value);
                  markDirty();
                }}
                placeholder="https://ornek.com/kapak.jpg"
                className="mt-1.5 w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-3 py-2 text-sm text-[#F5F9FF] placeholder:text-[#64748B] focus:border-[#2878FF] focus:outline-none"
              />
              {safeCoverPreview ? (
                <div className="mt-2.5 space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={safeCoverPreview}
                    alt="Kapak görseli önizlemesi"
                    className="h-32 w-full rounded-[10px] border border-[#1B2B43] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCoverImageUrl("");
                      markDirty();
                    }}
                    className="text-xs text-[#FCA5A5] hover:underline"
                  >
                    Kapak görselini kaldır
                  </button>
                </div>
              ) : null}
            </div>

            <div className="space-y-1 border-t border-[#1B2B43] pt-3 text-xs text-[#A8B8CD]">
              <p>
                Yazar:{" "}
                <span className="font-medium text-[#F5F9FF]">
                  {currentPost?.author?.fullName ?? session?.user?.fullName ?? "Yazar"}
                </span>
              </p>
              {currentPost?.updatedAt ? (
                <p>
                  Son güncelleme:{" "}
                  <span className="font-mono text-[#F5F9FF]">
                    {new Date(currentPost.updatedAt).toLocaleString("tr-TR", {
                      timeZone: "Europe/Istanbul",
                    })}
                  </span>
                </p>
              ) : null}
            </div>

            <div className="space-y-2.5 border-t border-[#1B2B43] pt-4">
              <button
                type="button"
                disabled={saveStatus === "saving"}
                onClick={() => handlePersist()}
                className="w-full rounded-[10px] border border-[#1B2B43] bg-[#081321] px-4 py-2.5 text-sm font-medium text-[#F5F9FF] transition-colors duration-150 hover:border-[#304968] hover:bg-[#112039] disabled:opacity-60"
              >
                Taslağı Kaydet
              </button>

              {currentStatus === "DRAFT" ? (
                <button
                  type="button"
                  disabled={saveStatus === "saving"}
                  onClick={() => handlePersist("IN_REVIEW")}
                  className="w-full rounded-[10px] border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-4 py-2.5 text-sm font-medium text-[#FCD34D] transition-colors duration-150 hover:bg-[#F59E0B]/25 disabled:opacity-60"
                >
                  İncelemeye Gönder
                </button>
              ) : null}

              {canPublish && currentStatus !== "PUBLISHED" ? (
                <button
                  type="button"
                  disabled={saveStatus === "saving"}
                  onClick={() => setPublishDialogOpen(true)}
                  className="w-full rounded-[10px] bg-[#2878FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#438AFF] disabled:opacity-60"
                >
                  Yayınla
                </button>
              ) : null}
            </div>
          </div>
        </aside>
      </div>

      <PublishConfirmationDialog
        open={publishDialogOpen}
        articleTitle={title || "Başlıksız Yazı"}
        loading={saveStatus === "saving"}
        error={errorMessage}
        onConfirm={() => handlePersist("PUBLISHED")}
        onCancel={() => setPublishDialogOpen(false)}
      />

      <AdminConfirmDialog
        open={leaveDialogOpen}
        title="Kaydedilmemiş Değişiklikler"
        description="Kaydedilmemiş değişiklikleriniz var. Sayfadan ayrılmak istediğinize emin misiniz?"
        confirmLabel="Sayfadan Ayrıl"
        cancelLabel="Yazmaya Devam Et"
        tone="danger"
        onConfirm={() => {
          setLeaveDialogOpen(false);
          router.push("/admin/blog");
        }}
        onCancel={() => setLeaveDialogOpen(false)}
      />
    </div>
  );
}
