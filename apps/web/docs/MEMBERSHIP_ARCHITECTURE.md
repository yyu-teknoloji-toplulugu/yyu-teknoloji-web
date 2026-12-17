# Üyelik Yaşam Döngüsü ve Hesap Mimarisi

**Branch:** `feat/membership-account-activation`

## 1. Temel Prensipler
- Sistem yalnızca onaylanmış topluluk üyeleri içindir; yeni öğrenci portalı veya misafir kayıt sistemi yoktur.
- `Role.MEMBER` tek başına onaylı topluluk üyeliğinin kanıtı değildir. Etkinlik kaydı (`POST /api/v1/events/:id/register`) kullanıcının `User.isActive === true` VE `Membership.status === ACTIVE` olmasını zorunlu kılar.
- `ApplicationType.COMMITTEE` başvuruları tek başına otomatik topluluk üyeliği sağlamaz.
- Mevcut kullanıcı hesaplarının parolaları ve rolleri başvuru onayıyla otomatik değiştirilmez.

## 2. Veritabanı Modelleri (`apps/api/prisma/schema.prisma`)
- **`Membership` (`memberships`):** `userId` (unique), `applicationId` (unique), `email` (unique), `status` (`PENDING`, `APPROVED`, `ACTIVATION_PENDING`, `ACTIVE`, `SUSPENDED`, `REVOKED`), `approvedAt`, `approvedById`, `activatedAt`, `suspendedAt`, `revokedAt`, `statusReason`.
- **`AccountActivationToken` (`account_activation_tokens`):** `membershipId`, `tokenHash` (SHA-256), `expiresAt` (24 saat), `usedAt`, `revokedAt`.
- **`PasswordResetToken` (`password_reset_tokens`):** `userId`, `tokenHash` (SHA-256), `expiresAt` (30 dakika), `usedAt`, `revokedAt`.
- **`EmailDelivery` (`email_deliveries`):** `templateType`, `recipientEmail`, `status` (`PENDING`, `SENT`, `FAILED`, `SKIPPED`), `attempts`, `lastError`, `dedupeKey`.

## 3. Yaşam Döngüsü Akışı
1. `/basvuru` → `Application` (`PENDING`) + `APPLICATION_RECEIVED` e-postası.
2. Admin `/admin/applications` onayı (`PATCH /admin/applications/:id`) → `Membership` (`ACTIVATION_PENDING`) + 24 saatlik `AccountActivationToken` + `APPLICATION_APPROVED_ACTIVATION` e-postası + `AuditLog`.
3. Kullanıcı `/hesap-aktivasyonu?token=...` üzerinden parolasını belirler (veya mevcut hesabının parolasıyla sahipliğini doğrular) → `Membership.status = ACTIVE`, `User` bağlanır, `MEMBERSHIP_ACTIVATED` e-postası gider.
4. Admin `/admin/members` üzerinden üyeleri arayabilir, davet yenileyebilir ve `ACTIVE` / `SUSPENDED` / `REVOKED` geçişlerini yönetebilir.
