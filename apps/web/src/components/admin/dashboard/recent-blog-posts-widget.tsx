import Link from "next/link";
import { FileTextIcon } from "@/components/admin/admin-icons";
import {
  AdminStatusBadge,
  type AdminBadgeTone,
} from "@/components/admin/admin-status-badge";
import type { BlogPostStatus } from "@/types/admin";
import type {
  DashboardSectionState,
  RecentArticleSummary,
} from "@/types/dashboard";
import { DashboardWidgetContainer } from "./dashboard-widget-container";

const POST_STATUS_MAP: Record<
  BlogPostStatus,
  { label: string; tone: AdminBadgeTone }
> = {
  DRAFT: { label: "Taslak", tone: "neutral" },
  IN_REVIEW: { label: "İncelemede", tone: "warning" },
  PUBLISHED: { label: "Yayında", tone: "success" },
};

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

interface RecentBlogPostsWidgetProps {
  section: DashboardSectionState<RecentArticleSummary[]>;
  isEditorView: boolean;
  loading: boolean;
  onRetry: () => void;
}

export function RecentBlogPostsWidget({
  section,
  isEditorView,
  loading,
  onRetry,
}: RecentBlogPostsWidgetProps) {
  const posts = section.data ?? [];
  const isEmpty = !loading && !section.error && posts.length === 0;

  return (
    <DashboardWidgetContainer
      title="Son Blog Yazıları"
      subtitle={
        isEditorView
          ? "Yalnızca size ait son güncellenen yazılar"
          : "Son güncellenen en fazla 5 blog içeriği"
      }
      icon={<FileTextIcon className="h-4 w-4" />}
      iconToneClass="border-[#A78BFA]/30 bg-[#A78BFA]/10 text-[#A78BFA]"
      source={section.source}
      loading={loading}
      error={section.error}
      unavailableReason={section.unavailableReason}
      isEmpty={isEmpty}
      emptyTitle="Henüz yayınlanmış içerik bulunmuyor"
      emptyDescription="Yetkili olduğunuz alanda görüntülenecek blog yazısı yok."
      onRetry={onRetry}
      headerAction={
        <Link
          href="/admin/blog"
          className="text-xs font-medium text-[#2DD4BF] transition-colors duration-150 hover:text-[#22D3EE]"
        >
          Tümünü Yönet →
        </Link>
      }
    >
      <ul className="divide-y divide-[#1B2B43]/80">
        {posts.map((post) => {
          const statusInfo = POST_STATUS_MAP[post.status];
          return (
            <li key={post.id}>
              <Link
                href={`/admin/blog/${post.id}/preview`}
                className="-mx-2 flex items-center justify-between gap-3 rounded-[10px] px-2 py-3 transition-colors duration-150 hover:bg-[#112039]/70"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F5F9FF]">
                    {post.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#A8B8CD]">
                    {post.author.fullName}
                    {post.category ? ` · ${post.category.name}` : ""}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#A8B8CD]/80">
                    Güncelleme: {formatDate(post.updatedAt)}
                  </p>
                </div>
                <AdminStatusBadge
                  label={statusInfo.label}
                  tone={statusInfo.tone}
                  className="shrink-0"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </DashboardWidgetContainer>
  );
}
