# Admin Paneli & CMS — Güvenlik, Yetkilendirme ve Gizlilik Raporu (Faz 11 — SENTINEL)

**Tarih:** 17 Aralık 2026
**Branch:** `feat/web-admin-panel`
**Referans Commit'ler:** Checkpoint `e6896f0`, `origin/main` güvenlik güncellemesi `2f5a93b`, birleştirme `9927e8c`

---

## 1. Kimlik Doğrulama ve Oturum Yaşam Döngüsü

- **Next.js BFF Mimarisi:** `apps/web/src/app/api/admin/auth/{login,session,refresh,logout}/route.ts` uç noktaları üzerinden çalışır.
- **Çerez Yapılandırması (`yyu_admin_rt`):**
  - `HttpOnly: true` (tarayıcı JavaScript'i okuyamaz)
  - `SameSite: "lax"`
  - `Path: "/api/admin/auth"` (dar kapsam)
  - `Secure: true` (`NODE_ENV === "production"` ortamında)
  - `maxAge: 7 gün` (çıkışta `0` ile temizlenir)
- **Access Token:** Yalnızca bellek içi React state'te (`AdminAuthProvider`) tutulur; `localStorage`, `sessionStorage`, URL parametreleri veya konsol günlüklerine yazılmaz.
- **Tekil Kilitli Yenileme & Yarış Durumu Koruması:** `inFlightRefreshPromise` ile eşzamanlı yenileme istekleri tekilleştirilir; `sessionEpochRef` ile çıkış (`logout`) veya hesap değişimi sırasında bekleyen yenileme yanıtlarının eski oturumu geri diriltmesi engellenir.
- **CSRF & Önbellek Koruması:** Tüm `POST` BFF rotaları `verifySameOriginRequest` (`Sec-Fetch-Site` + `Origin`/`Host` eşleşmesi) ile doğrulanır ve tüm `/api/admin/auth/*` yanıtları `Cache-Control: no-store, no-cache, must-revalidate, private` başlıklarıyla döner.

---

## 2. RBAC ve Backend `2f5a93b` Güvenlik Güncellemesi

- `getDashboardSummary(actor)`: `SUPER_ADMIN` ve `BOARD_MEMBER` dışındaki rollere (`EDITOR`, `COMMITTEE_LEAD`) `recentAuditLogs` artık döndürülmez (`[]`).
- `listApplications(actor)`: `COMMITTEE_LEAD` yalnızca kendi yönettiği komiteye ait başvuruları görür ve `email`, `phone`, `studentNumber` alanları backend tarafından maskelenmiş gelir (`maskEmail`, `maskPhone`, `maskStudentNumber`).
- Frontend `AdminApplicationListItem` ve çekmece bileşenleri maskelenmiş veriyi olduğu gibi gösterir, hiçbir zaman yeniden üretmeye çalışmaz ve `localStorage`/`sessionStorage` üzerinde saklamaz.

---

## 3. Güvenli İçerik İşleme (XSS Koruması)

- Tüm `apps/web/src` taramasında `dangerouslySetInnerHTML`, `innerHTML`, `eval()` ve `new Function` kullanımına rastlanmadı (`0` bulgu).
- `MarkdownPreview` bileşeni saf React JSX tokenizasyonu kullanır; bağlantılar ve görseller `isSafeHttpUrl` ile yalnızca `http:` ve `https:` protokollerine kısıtlıdır, harici linklerde `rel="noopener noreferrer nofollow"` uygulanır.

---

## 4. Production Demo Kısıtlamaları ve Güvenlik Başlıkları

- `IS_DEMO_AUTH_ENABLED = process.env.NODE_ENV !== "production"` ile production'da demo girişi ve demo oturum kurtarma tamamen kapalıdır.
- `/dev/motion` sayfası `NODE_ENV === "production"` olduğunda `notFound()` döndürür.
- `apps/web/next.config.ts` güvenlik başlıkları: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self), microphone=(), geolocation=()`.
- **Gelecek Issue #16 (Kamera QR Check-in) Notu:** Mevcut `camera=(self)` politikası yalnızca aynı kaynaklı yetkili sayfalarda kamera kullanımına izin verir; yeni genel kamera kısıtlaması eklenmemiştir.

---

## 5. Kalan Backend Gereksinimleri

- `GET /api/v1/admin/blog/posts/:id` (tekil admin blog detayı)
- `PATCH /api/v1/admin/announcements/:id` (duyuru düzenleme / sabitleme güncelleme)
- `applications` ve `audit-logs` listelerinde sunucu taraflı arama/tarih/kategori filtrelemesi
- Başvuru onayında otomatik üyelik hesabı oluşturma veya açık bilgi akışı
