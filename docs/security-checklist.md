# Güvenlik & QA Kontrol Listesi (`docs/security-checklist.md`)

Bu doküman, `yyu-teknoloji-web` (ve ortak NestJS API / PostgreSQL katmanı) için Siber Güvenlik & QA standartlarını, RBAC yetki matrisini ve PR kabul kriterlerini tanımlar (`#5`, `#14`).

---

## 1. RBAC Yetki Matrisi (`/api/v1/admin/*` & Check-in)

| Yetki / Uç Nokta | `SUPER_ADMIN` | `BOARD_MEMBER` | `EDITOR` | `COMMITTEE_LEAD` | `MEMBER` |
| --- | :---: | :---: | :---: | :---: | :---: |
| `GET /admin/dashboard` (Sayaçlar) | ✅ | ✅ | ✅ | ✅ | ❌ |
| `GET /admin/dashboard` (`recentAuditLogs`) | ✅ | ✅ | ❌ (`[]`) | ❌ (`[]`) | ❌ |
| `GET /admin/audit-logs` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `GET /admin/blog/posts` | ✅ (Tümü) | ✅ (Tümü) | ✅ (Kendi) | ❌ | ❌ |
| `POST /admin/blog/posts` | ✅ | ✅ | ✅ (`DRAFT`/`IN_REVIEW`) | ❌ | ❌ |
| `PATCH /admin/blog/posts/:id` | ✅ | ✅ | ✅ (Kendi, yayın yok) | ❌ | ❌ |
| `DELETE /admin/blog/posts/:id` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `GET/POST/PATCH /admin/events` | ✅ | ✅ | ❌ | ✅ | ❌ |
| `DELETE /admin/events/:id` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `GET/POST /admin/announcements` | ✅ | ✅ | ❌ | ✅ | ❌ |
| `DELETE /admin/announcements/:id` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `GET /admin/applications` | ✅ (Tam) | ✅ (Tam) | ❌ | ✅ (Kendi komitesi + KVKK maskeli) | ❌ |
| `PATCH /admin/applications/:id` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `POST /admin/events/:id/check-in` | ✅ | ✅ | ❌ | ✅ | ❌ |

---

## 2. Kimlik Doğrulama (Auth) ve Oturum Güvenliği
- [x] Parolalar `bcryptjs` (cost `12`) ile hashlenir; düz metin parola asla kaydedilmez veya döndürülmez.
- [x] `JWT_SECRET` yalnızca ortam değişkeninden (`ConfigService.getOrThrow`) okunur; hardcoded fallback yoktur.
- [x] Kısa ömürlü Access Token (`15m`) ve veritabanında hashli (`refreshTokenHash`) tutulan Refresh Token (`7d`) rotasyonu uygulanır; `/auth/logout` token'ı iptal eder.
- [x] Açık kayıt (`POST /auth/register`) istemciden rol kabul etmez; her zaman `Role.MEMBER` atar.
- [x] Auth uç noktalarında `ThrottlerModule` ile brute-force hız sınırı uygulanır.

---

## 3. IDOR, KVKK ve Veri Doğrulama
- [x] Global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) tüm isteklerde aktiftir.
- [x] Tüm `:id` parametreleri `ParseUUIDPipe` ile doğrulanır.
- [x] `EDITOR` rolü başkasının blog yazısını düzenleyemez (IDOR koruması) ve doğrudan `PUBLISHED` yapamaz.
- [x] `COMMITTEE_LEAD` rolü `GET /admin/applications` içinde yalnızca lideri olduğu komitenin başvurularını görür; `email`, `phone` ve `studentNumber` alanları KVKK kapsamında maskelenir.
- [x] `audit_logs` içinde ham IP saklanmaz (`hashIp` ile kısaltılmış SHA-256 özeti yazılır).

---

## 4. Blog XSS Koruması & Medya Yükleme Kuralları
- [x] Blog render katmanı (`apps/web/src/lib/utils/markdown.ts` + `markdown-content.tsx`) `dangerouslySetInnerHTML` kullanmaz; kendi AST blok/token dönüştürücüsüyle React elemanları üretir.
- [x] Markdown linkleri `isSafeHref` ile denetlenir; `javascript:`, `data:` ve `//` protokol-göreli yönlendirmeler reddedilir, dış bağlantılara `rel="noopener noreferrer"` eklenir.
- [ ] Dosya yükleme endpoint'i eklendiğinde:
  - Yalnızca izinli raster MIME türleri (`image/webp`, `image/png`, `image/jpeg`) ve dosya sihirli bayt (magic bytes) kontrolü uygulanacaktır.
  - `image/svg+xml` Stored XSS riski nedeniyle doğrudan yüklemeye kapalı tutulacak veya izole/sanitize edilecektir.
  - Maksimum dosya boyutu (örn. `5 MB`) backend'de zorunlu tutulacaktır.

---

## 5. Etkinlik QR Bilet & Check-in Güvenliği
- [x] `qr_token` sıralı ID olamaz; `crypto.randomBytes(24).toString("hex")` (48 karakter CSPRNG) ile üretilir.
- [x] `POST /admin/events/:id/check-in` atomik `prisma.$transaction` içinde çalışır; başka etkinliğe ait veya `CANCELLED` biletleri reddeder, `ATTENDED` biletlerde `alreadyCheckedIn: true` döner (mükerrer giriş/replay koruması) ve işlemi `audit_logs`'a yazar.

---

## 6. Altyapı, HTTP Başlıkları ve CI/CD Güvenliği
- [x] `main` branch'i korumalıdır (`required_approving_review_count: 1`, `require_code_owner_reviews: true`, `allow_force_pushes: false`).
- [x] `.github/workflows/ci.yml` içinde takip edilen `.env` kontrolü ve açık kaynak **Gitleaks CLI** gizli anahtar taraması (`secret-scan`) her push/PR'da çalışır.
- [x] `AllExceptionsFilter` üretim hatalarında stack trace ve DB detaylarını gizler.
- [x] Express `x-powered-by` başlığı kapalıdır; API ve Next.js `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` ve `Permissions-Policy` güvenlik başlıklarını gönderir.
- [x] Swagger UI (`/api/docs`) ve Next.js `/dev/*` test rotaları `NODE_ENV === "production"` ortamında kapalıdır.
