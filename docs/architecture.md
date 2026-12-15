# Sistem Mimarisi — `yyu-teknoloji-web`

Bu doküman, Van YYÜ Teknoloji Topluluğu Web Platformu (ve Mobil Uygulama ile ortak Backend/Veritabanı katmanı) için onaylanan mimari yapıyı özetler.

## 1. Teknoloji Seçimi ve Gerekçesi

- **Frontend:** `Next.js` (App Router, TypeScript) + `Tailwind CSS`
  - Kurumsal tanıtım sayfaları, etkinlikler ve **Blog/Makale** sayfaları için sunucu taraflı render (SSR/SSG) ve dinamik SEO (`generateMetadata`, OpenGraph) sağlar.
  - Arayüzler sıfırdan Figma üretimi beklenmeden **Design-in-Code** yaklaşımıyla (`kapsul.org.tr` görsel ve geçiş çizgisi referans alınarak) Frontend ekibi tarafından doğrudan senkron kodlanır.
- **Backend API:** `NestJS` (TypeScript) + `Swagger (OpenAPI)` + `class-validator`
  - Web ve Mobil uygulamalar için tek ortak REST API (`/api/v1/*`) sunar.
  - Modüler mimari (`auth`, `blog`, `events`, `announcements`, `committees`, `applications`, `admin`), hazır Guard/Interceptor/Pipe yapıları ve otomatik Swagger dokümantasyonu sayesinde Contract-First geliştirmeyi hızlandırır.
- **Veritabanı & ORM:** `PostgreSQL` + `Prisma ORM`
  - Tip güvenli sorgular, SQL Injection koruması, net migration geçmişi ve NestJS ile yüksek TypeScript uyumu sağlar.

## 2. Önerilen Monorepo Klasör Yapısı

```text
yyu-teknoloji-web/
├── apps/
│   ├── web/                 # Next.js (App Router) Web + Blog + Admin Paneli
│   └── api/                 # NestJS Ortak REST API + Prisma
│       └── prisma/
│           ├── schema.prisma
│           └── seed.ts
├── docs/
│   ├── architecture.md      # Sistem mimarisi
│   ├── db-schema.md         # ER diyagramı ve indeks kararları (Serhat Pulat)
│   ├── api-contract.md      # Örnek JSON sözleşmeleri (Medine Akıncı)
│   └── security-checklist.md# RBAC & OWASP kontrol listesi (Barış Someroğlu)
├── docker-compose.yml       # Lokal PostgreSQL ortamı
├── .env.example             # Ortam değişkeni şablonu
├── .antigravityrules        # Zorunlu kod & güvenlik standartları
└── .github/
    ├── CODEOWNERS
    └── workflows/ci.yml
```

## 3. Uygulama Modülleri ve Route Haritası

### A. Herkese Açık (Public) Sayfalar
- `/` — Ana Sayfa (vizyon, yaklaşan etkinlik sayacı, öne çıkan duyurular, son blog yazıları, sponsorlar)
- `/hakkimizda` — Topluluk misyonu, yönetim kurulu ve komiteler
- `/etkinlikler` ve `/etkinlikler/[slug]` — Etkinlik listesi, detay ve üye/katılımcı kayıt formu
- `/biletim` (veya `/profil/etkinliklerim`) — Web üzerinden kayıt olunan etkinliklerin QR biletini görüntüleme (Mobil uygulama ile ortak API)
- `/duyurular` — Topluluk duyuruları
- `/blog` ve `/blog/[slug]` — Teknik blog ve makale platformu (kategori/etiket filtresi, arama, yazar kartı, okuma süresi, içindekiler, SEO)
- `/basvuru` — Üyelik ve komite başvuru formu

### B. Korumalı Yönetim Paneli (`/admin`)
- `/admin/login` — Yönetici ve editör girişi
- `/admin` — Genel özet (yaklaşan etkinlikler, bekleyen başvurular, taslak/incelemede bekleyen blog yazıları)
- `/admin/blog` — Blog & Makale CMS (oluşturma, Markdown düzenleme/önizleme, kategori/etiket atama, yayın durumu akışı)
- `/admin/events` — Etkinlik oluşturma, düzenleme, katılımcı/kayıt listesi
- `/admin/events/[id]/checkin` (ve hızlı erişim `/admin/checkin`) — Etkinlik kapısında **kamera ile QR okutma** ve **manuel bilet kodu doğrulama** yoklama ekranı
- `/admin/announcements` — Duyuru yönetimi
- `/admin/applications` — Üyelik ve komite başvurularını inceleme, onaylama/reddetme
- `/admin/team` — Yönetim kurulu, komiteler ve sponsor yönetimi (`SUPER_ADMIN` / `BOARD_MEMBER`)

## 4. Rol Tabanlı Yetkilendirme (RBAC) Matrisi

| Rol | Yetki Kapsamı |
| --- | --- |
| `SUPER_ADMIN` | Tüm sistem ayarları, rol atama, yayınlama, silme ve audit log görüntüleme |
| `BOARD_MEMBER` | Etkinlik, duyuru, başvuru onayı, blog inceleme ve yayınlama (`PUBLISHED`) |
| `EDITOR` | Kendi blog/makale taslaklarını (`DRAFT`) oluşturma/düzenleme ve incelemeye gönderme (`IN_REVIEW`) |
| `COMMITTEE_LEAD` | Kendi komitesine ait etkinlik/duyuru taslakları, komite başvuruları ve etkinlik kapısı QR check-in doğrulaması |
| `MEMBER` | Topluluk üyesi profili, etkinlik kayıtları ve kendi QR biletlerini görüntüleme |

## 5. Etkinlik Kayıt, Mobil QR Bilet ve Admin Check-in Akışı

Web sitesi, Mobil Uygulama ve Yönetim Paneli tek ortak NestJS API üzerinden aşağıdaki uçtan uca akışla çalışır:

1. **Etkinliğe Kayıt (Web):**
   - Üye web sitesinde `/etkinlikler/[slug]` üzerinden etkinliğe kayıt olur (`POST /api/v1/events/:id/register`).
   - Backend `event_registrations` tablosunda benzersiz ve tahmin edilemez bir `qr_token` (kriptografik rastgele UUID/hex veya HMAC imzalı bilet kodu) üretir; durum `REGISTERED` olarak kaydedilir.
   - Kayıt yanıtı hem web ekranında anında QR bilet olarak gösterilir hem de veritabanında üye hesabıyla ilişkilendirilir.

2. **QR Biletin Mobil Uygulamadan Açılması (Web & Mobil Ortak):**
   - Üye `yyu-teknoloji-mobil` uygulamasına giriş yaptığında `GET /api/v1/me/registrations` uç noktasından kayıtlı olduğu yaklaşan etkinlikleri ve her etkinliğe özel `qr_token` bilgisini çeker.
   - Mobil uygulama bu `qr_token` değerini (ör. `YYU-EVT:<event_id>:<token>`) ekranda QR kod olarak üretir ve etkinlik günü kapıda gösterir.

3. **Admin Panelinden QR Doğrulama ve Yoklama (Check-in):**
   - Görevli yönetim kurulu veya komite sorumlusu (`SUPER_ADMIN`, `BOARD_MEMBER`, `COMMITTEE_LEAD`) web sitesinde `/admin/events/[id]/checkin` (veya genel `/admin/checkin`) ekranını açar.
   - Tarayıcı kamerası (ör. WebRTC / QR scanner bileşeni) veya manuel kod girişiyle QR okutulur; frontend `POST /api/v1/admin/events/:id/check-in` isteği gönderir.
   - Backend atomik bir işlemle `qr_token`'ı kontrol eder:
     - **Geçerli (`REGISTERED`):** Durumu `ATTENDED` yapar, `checked_in_at` ve `checked_in_by` alanlarını kaydeder, `audit_logs`'a yazar ve ekranda yeşil onay + katılımcı bilgisi gösterir.
     - **Daha Önce Okutulmuş (`ATTENDED`):** Mükerrer girişi önlemek için sarı uyarı + ilk giriş saati (`checked_in_at`) bilgisini döner (idempotent / replay koruması).
     - **Geçersiz / İptal Edilmiş / Başka Etkinliğe Ait:** Kırmızı hata uyarısı döner.

## 6. Çekirdek Veri Modeli Özeti

- **Kullanıcı & Yetki:** `users`, `roles`, `committees`, `committee_members`, `board_members`
- **Etkinlik & Topluluk:** `events`, `event_registrations` (`qr_token`, `status`, `checked_in_at`, `checked_in_by`), `announcements`, `applications`, `sponsors`
- **Blog & CMS:** `blog_posts` (`DRAFT | IN_REVIEW | PUBLISHED`), `blog_categories`, `blog_tags`, `blog_post_tags`
- **Güvenlik & Medya:** `media_assets`, `audit_logs`

## 7. Güvenlik İlkeleri (Özet)
- Tüm API istekleri NestJS global `ValidationPipe` (`whitelist: true`) ile doğrulanır.
- QR bilet kodları sıralı tam sayı (`1, 2, 3`) olamaz; kriptografik rastgele/imzalı token kullanılır ve check-in endpoint'i yalnızca yetkili rollere + rate limit korumasına tabidir.
- Blog Markdown/HTML çıktıları frontend'de mutlaka sanitize edilir (XSS önlemi).
- Dosya yüklemelerinde MIME tipi ve boyut sınırı backend tarafında zorunlu tutulur.
- Kişisel veriler (başvuru telefonu, e-posta, öğrenci no) KVKK kapsamında minimum yetkiyle görüntülenir; yöneticilerin kritik işlemleri `audit_logs` tablosuna yazılır.
