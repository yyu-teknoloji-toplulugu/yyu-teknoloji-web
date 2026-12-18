# Üyelik, Aktivasyon ve Parola Sıfırlama API Sözleşmesi

Tüm endpointler `/api/v1` öneki altındadır ve Swagger (`/api/docs`) üzerinde tanımlıdır.

## Public Auth Endpointleri
- `POST /auth/activation/verify` — `{ token }` → `{ valid, fullName, emailMasked, department, existingAccount, expiresAt }` (`Cache-Control: no-store`)
- `POST /auth/activation/complete` — `{ token, password?, currentPassword? }` → `{ activated: true, message }` (`Cache-Control: no-store`)
- `POST /auth/activation/resend` — `{ email }` → `{ accepted: true, message }` (Rate limit: 5/dk)
- `POST /auth/forgot-password` — `{ email }` → `{ accepted: true, message }` (Rate limit: 5/dk)
- `POST /auth/reset-password` — `{ token, newPassword }` → `{ reset: true, message }` (`Cache-Control: no-store`)

## Admin Üyelik Yönetimi (`SUPER_ADMIN`, `BOARD_MEMBER`)
- `GET /admin/members?page&limit&q&status` — Üye listesi, istatistikler ve `legacyApprovedApplications`
- `GET /admin/members/:id` — Üye detayı ve `emailDeliveries`
- `POST /admin/members/invite-from-application/:applicationId` — Onaylı eski `MEMBERSHIP` başvurusu için tekil aktivasyon daveti
- `POST /admin/members/:id/resend-activation` — Aktivasyon bağlantısı yenileme
- `PATCH /admin/members/:id/status` — `{ status: "ACTIVE" | "SUSPENDED" | "REVOKED", reason? }`
