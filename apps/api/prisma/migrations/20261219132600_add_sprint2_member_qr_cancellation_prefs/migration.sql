-- AlterTable
ALTER TABLE "applications" ADD COLUMN     "user_id" TEXT;

-- AlterTable
ALTER TABLE "event_registrations" ADD COLUMN     "cancelled_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "member_qr_token" TEXT;

-- Backfill existing users with unpredictable 48-char cryptographic hex QR tokens
UPDATE "users"
SET "member_qr_token" = replace(gen_random_uuid()::text, '-', '') || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)
WHERE "member_qr_token" IS NULL;

-- Backfill cancelled_at for any previously cancelled event registrations
UPDATE "event_registrations"
SET "cancelled_at" = "updated_at"
WHERE "status" = 'CANCELLED' AND "cancelled_at" IS NULL;

-- CreateTable
CREATE TABLE "user_notification_preferences" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "push_enabled" BOOLEAN NOT NULL DEFAULT true,
    "event_alerts" BOOLEAN NOT NULL DEFAULT true,
    "blog_alerts" BOOLEAN NOT NULL DEFAULT true,
    "application_alerts" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_notification_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_notification_preferences_user_id_key" ON "user_notification_preferences"("user_id");

-- CreateIndex
CREATE INDEX "applications_user_id_created_at_idx" ON "applications"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "users_member_qr_token_key" ON "users"("member_qr_token");

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_notification_preferences" ADD CONSTRAINT "user_notification_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
