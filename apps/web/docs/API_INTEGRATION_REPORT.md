# Admin Paneli & CMS — API Entegrasyon Raporu (Faz 05.5)

**Tarih:** 16 Aralık 2026  
**Kapsam:** `apps/web` — `origin/main` (`a1c4453`) ile sözleşme senkronizasyonu

## 1. Doğrulanan Backend Yapısı (`apps/api`)

- **Genel API Ön Eki:** `/api/v1` (`apps/api/src/main.ts`)
- **Varsayılan Port:** `4000` (`API_PORT=4000`)
- **Frontend Ortam Değişkeni:** `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`
- **Yanıt Zarfı (`ResponseEnvelopeInterceptor`):** `{ success: true, data, meta? }`
- **Kimlik Doğrulama:** `Bearer` JWT (`Authorization: Bearer <accessToken>`). Production'da demo girişi tamamen devre dışıdır ve gerçek API token'ları `localStorage` yerine yalnızca bellek içinde (in-memory) tutulur.

## 2. Doğrulanan Uç Noktalar

| Modül | Yöntem & Yol | Durum | Frontend Entegrasyonu |
| :--- | :--- | :--- | :--- |
| Auth | `POST /auth/login` | `AVAILABLE` | `src/lib/api/auth.ts` (`loginAdmin`) |
| Auth | `POST /auth/refresh` | `AVAILABLE` | `src/lib/api/auth.ts` (`refreshAdminToken`) |
| Auth | `POST /auth/logout` | `AVAILABLE` | `src/lib/api/auth.ts` (`logoutAdmin`) |
| Auth | `GET /auth/me` | `AVAILABLE` | `src/lib/api/auth.ts` (`fetchCurrentAdminUser`) |
| Dashboard | `GET /admin/dashboard` | `AVAILABLE` | `src/lib/api/dashboard.ts` (`getDashboardData`) |
| Blog CMS | `GET /admin/blog/posts` | `AVAILABLE` | `src/lib/api/blog-admin.ts` (`listAdminBlogPosts`) |
| Blog CMS | `POST /admin/blog/posts` | `AVAILABLE` | `src/lib/api/blog-admin.ts` (`createAdminBlogPost`) |
| Blog CMS | `PATCH /admin/blog/posts/:id` | `AVAILABLE` | `src/lib/api/blog-admin.ts` (`updateAdminBlogPost`) |
| Blog CMS | `DELETE /admin/blog/posts/:id` | `AVAILABLE` | `src/lib/api/blog-admin.ts` (`deleteAdminBlogPost`) |
| Blog CMS | `GET /blog/categories` | `AVAILABLE` | `src/lib/api/blog-admin.ts` (`listAdminBlogCategories`) |
| Etkinlikler | `GET /admin/events` | `AVAILABLE` | `src/lib/api/admin-events.ts` (`listAdminEvents`) |
| Etkinlikler | `POST /admin/events` | `AVAILABLE` | `src/lib/api/admin-events.ts` (`createAdminEvent`) |
| Etkinlikler | `PATCH /admin/events/:id` | `AVAILABLE` | `src/lib/api/admin-events.ts` (`updateAdminEvent`) |
| Etkinlikler | `DELETE /admin/events/:id` | `AVAILABLE` | `src/lib/api/admin-events.ts` (`deleteAdminEvent`) |
| Duyurular | `GET /admin/announcements` | `AVAILABLE` | `src/lib/api/admin-announcements.ts` (`listAdminAnnouncements`) |
| Duyurular | `POST /admin/announcements` | `AVAILABLE` | `src/lib/api/admin-announcements.ts` (`createAdminAnnouncement`) |
| Duyurular | `DELETE /admin/announcements/:id` | `AVAILABLE` | `src/lib/api/admin-announcements.ts` (`deleteAdminAnnouncement`) |
| Başvurular | `GET /admin/applications` | `AVAILABLE` | `src/lib/api/dashboard.ts` |
| Başvurular | `PATCH /admin/applications/:id` | `AVAILABLE` | Faz 07'de arayüze bağlanacak |
| Denetim | `GET /admin/audit-logs` | `AVAILABLE` | Faz 08'de tam listeye bağlanacak |

## 3. Halka Açık Blog (Issue #11 / PR #23) Uyumluluğu

- `origin/main` üzerindeki `apps/web/src/lib/api/blog.ts` şu anda `mockBlogPosts` üzerinden çalışmaktadır (`GET /api/v1/blog/posts` henüz bağlı değildir).
- Bu nedenle Admin Paneli'nden gerçek API'ye yayınlanan bir yazı, Issue #11 halka açık blog katmanı gerçek API'ye geçirilene kadar `/blog` sayfasında otomatik görünmez.
- PR #27 ile `CreateBlogPostDto` ve `UpdateBlogPostDto` içine eklenen `contentType` (`BLOG`, `TECHNICAL_ARTICLE`, `NEWS`) alanı `BlogContentType` olarak tip sistemine eklenmiştir.

## 4. Windows PowerShell Geliştirme ve Test Komutları

```powershell
# 1. PostgreSQL ve bağımlı servisleri başlat (Docker varsa)
docker compose up -d

# 2. Ortam değişkenlerini hazırla (.env yoksa .env.example dosyasından kopyala)
Copy-Item .env.example .env

# 3. Backend API'yi başlat (http://localhost:4000/api/v1)
npm run dev --workspace=@yyu/api

# 4. Frontend Web'i başlat (http://localhost:3000)
npm run dev --workspace=@yyu/web
```

- **Demo Modu:** Yalnızca `NODE_ENV !== "production"` iken `/admin/login` içindeki `Geliştirici Araçları` bölümünden açılır; gerçek API ile karıştırılmaz.
- **Gerçek API Modu:** `/admin/login` formundan backend'deki geçerli kullanıcı e-posta/parolası ile giriş yapılır (`NEXT_PUBLIC_API_URL` üzerinden `POST /auth/login`).


---

## 4. Faz 10.2 Güncellemesi — Gerçek Oturum, BFF & Veritabanı Entegrasyonu (16 Aralık 2026)

### Next.js BFF `HttpOnly` Çerez Oturumu
- `apps/web/src/app/api/admin/auth/{login,session,refresh,logout}/route.ts` ve `apps/web/src/lib/server/admin-bff-auth.ts` eklendi.
- `refreshToken` artık tarayıcı JavaScript'ine veya `localStorage`'a yazılmaz; sunucu tarafında `HttpOnly`, `SameSite=Lax`, `Path=/api/admin/auth` (`yyu_admin_rt`) çerezinde tutulur.
- `AdminAuthProvider` açılışta (F5 yenileme dahil) `/api/admin/auth/session` üzerinden oturumu geri yükler ve `accessToken` süresi dolmadan ~60 sn önce tekil kilitli (`inFlightRefreshPromise`) `/api/admin/auth/refresh` çağrısı yapar.

### Canlı Veri Kaynağı ve Veritabanı Doğrulaması (`yyu_admin_local_dev`)
- **Admin Modülleri (`REAL_API`):** Auth, Dashboard, Blog CMS (liste/oluşturma/güncelleme/silme), Etkinlikler (liste/oluşturma/güncelleme/silme), Duyurular (liste/oluşturma/silme), Başvurular (liste/inceleme), Denetim Kayıtları (salt okunur liste) gerçek NestJS API ve PostgreSQL 19 ile doğrulandı.
- **Halka Açık Web Modülleri (`DEVELOPMENT_MOCK`):** `src/lib/api/blog.ts` (Issue #11 — Zeynep), `src/lib/api/events.ts` ve `src/lib/api/community.ts` şu anda `src/mocks/*` kullanmaktadır; bu nedenle admin panelinden oluşturulan yeni kayıtlar backend public API'ye düşse bile public web arayüzü henüz mock veriden okumaya devam etmektedir.
