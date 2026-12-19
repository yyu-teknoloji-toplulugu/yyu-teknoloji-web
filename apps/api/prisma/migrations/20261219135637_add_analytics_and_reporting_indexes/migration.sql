-- CreateIndex
CREATE INDEX "applications_created_at_status_idx" ON "applications"("created_at", "status");

-- CreateIndex
CREATE INDEX "applications_type_status_created_at_idx" ON "applications"("type", "status", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_created_at_idx" ON "audit_logs"("entity_type", "created_at");

-- CreateIndex
CREATE INDEX "event_registrations_event_id_checked_in_at_idx" ON "event_registrations"("event_id", "checked_in_at");

-- CreateIndex
CREATE INDEX "memberships_status_approved_at_idx" ON "memberships"("status", "approved_at");

-- CreateIndex
CREATE INDEX "memberships_status_activated_at_idx" ON "memberships"("status", "activated_at");
