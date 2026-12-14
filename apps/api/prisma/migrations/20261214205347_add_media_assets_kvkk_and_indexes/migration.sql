-- AlterTable
ALTER TABLE "applications" ADD COLUMN     "kvkk_consent_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "anonymized_at" TIMESTAMP(3),
ADD COLUMN     "kvkk_consent_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "uploaded_by" TEXT,
    "alt_text" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "media_assets_uploaded_by_created_at_idx" ON "media_assets"("uploaded_by", "created_at");

-- CreateIndex
CREATE INDEX "media_assets_mime_type_created_at_idx" ON "media_assets"("mime_type", "created_at");

-- CreateIndex
CREATE INDEX "applications_committee_id_status_idx" ON "applications"("committee_id", "status");

-- CreateIndex
CREATE INDEX "applications_email_idx" ON "applications"("email");

-- CreateIndex
CREATE INDEX "audit_logs_actor_id_created_at_idx" ON "audit_logs"("actor_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_action_created_at_idx" ON "audit_logs"("action", "created_at");

-- CreateIndex
CREATE INDEX "blog_posts_author_id_status_idx" ON "blog_posts"("author_id", "status");

-- CreateIndex
CREATE INDEX "blog_posts_category_id_status_published_at_idx" ON "blog_posts"("category_id", "status", "published_at");

-- CreateIndex
CREATE INDEX "event_registrations_user_id_status_idx" ON "event_registrations"("user_id", "status");

-- CreateIndex
CREATE INDEX "events_starts_at_status_idx" ON "events"("starts_at", "status");

-- CreateIndex
CREATE INDEX "events_committee_id_status_idx" ON "events"("committee_id", "status");

-- CreateIndex
CREATE INDEX "sponsors_is_active_sort_order_idx" ON "sponsors"("is_active", "sort_order");

-- CreateIndex
CREATE INDEX "users_role_is_active_idx" ON "users"("role", "is_active");

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
