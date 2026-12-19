-- AlterTable
ALTER TABLE "applications" ADD COLUMN     "anonymized_at" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "account_activation_tokens_expires_at_used_at_revoked_at_idx" ON "account_activation_tokens"("expires_at", "used_at", "revoked_at");

-- CreateIndex
CREATE INDEX "account_activation_tokens_created_at_idx" ON "account_activation_tokens"("created_at");

-- CreateIndex
CREATE INDEX "applications_status_anonymized_at_created_at_idx" ON "applications"("status", "anonymized_at", "created_at");

-- CreateIndex
CREATE INDEX "email_deliveries_created_at_idx" ON "email_deliveries"("created_at");

-- CreateIndex
CREATE INDEX "memberships_status_revoked_at_idx" ON "memberships"("status", "revoked_at");

-- CreateIndex
CREATE INDEX "memberships_status_suspended_at_idx" ON "memberships"("status", "suspended_at");

-- CreateIndex
CREATE INDEX "password_reset_tokens_expires_at_used_at_revoked_at_idx" ON "password_reset_tokens"("expires_at", "used_at", "revoked_at");

-- CreateIndex
CREATE INDEX "password_reset_tokens_created_at_idx" ON "password_reset_tokens"("created_at");

-- CreateIndex
CREATE INDEX "users_is_active_anonymized_at_updated_at_idx" ON "users"("is_active", "anonymized_at", "updated_at");
