# Veritabanı Şeması ve ER Tasarımı (`docs/db-schema.md`)

**Sorumlu:** Serhat Pulat (`@srhatplt0`) — Veritabanı Mimarı  
**ORM & Veritabanı:** PostgreSQL 16 + Prisma ORM (`apps/api/prisma/schema.prisma`)  
**Kapsam:** Van YYÜ Teknoloji Topluluğu Web Sitesi (`yyu-teknoloji-web`) ve Mobil Uygulaması (`yyu-teknoloji-mobil`) ortak ilişkisel veritabanı katmanı.

---

## 1. Temel Tasarım İlkeleri

- **Adlandırma Standardı (`.antigravityrules`):**
  - Veritabanı tablo ve sütun adlarında istisnasız `snake_case` (`@@map` / `@map`) kullanılır.
  - TypeScript / Prisma Client tarafında `camelCase` alan adları kullanılır.
- **Birincil Anahtarlar (Primary Keys):**
  - Tüm ana tablolarda tahmin edilemez `UUID` (`@id @default(uuid())`) kullanılır; sıralı tamsayı (`1, 2, 3`) ID ifşası (IDOR/enumeration) önlenir.
  - Çoktan çoğa ara tablo `blog_post_tags` bileşik birincil anahtar (`@@id([postId, tagId])`) kullanır.
- **Referans Bütünlüğü (Referential Integrity):**
  - Kritik içerik üreticileri (`events.created_by_id`, `announcements.author_id`, `blog_posts.author_id`, `notification_campaigns.created_by_id`) için `ON DELETE RESTRICT` uygulanarak yetim içerik oluşması engellenir.
  - İsteğe bağlı ilişkilerde (`committee.lead_id`, `board_members.user_id`, `audit_logs.actor_id`, `checked_in_by_id`, `projects.committee_id`, `notifications.campaign_id`) `ON DELETE SET NULL` kullanılır.
  - Bağımlı alt kayıtlarda (`committee_members`, `event_registrations`, `event_gallery_items`, `blog_post_tags`, `device_tokens`, `notifications`) `ON DELETE CASCADE` uygulanır.
- **Güvenlik:**
  - Tüm veritabanı erişimleri Prisma ORM parametreli sorguları üzerinden yürütülür; ham string birleştirme SQL yasaktır.
  - Parolalar ve yenileme token'ları yalnızca tek yönlü hash olarak (`password_hash`, `refresh_token_hash`) saklanır.

---

## 2. Varlık-İlişki (ER) Diyagramı

```mermaid
erDiagram
    users ||--o{ committees : "leads (lead_id)"
    users ||--o{ committee_members : "joins (user_id)"
    committees ||--o{ committee_members : "has (committee_id)"
    users ||--o{ board_members : "linked (user_id)"

    users ||--o{ events : "creates (created_by_id)"
    committees ||--o{ events : "organizes (committee_id)"
    committees ||--o{ projects : "develops (committee_id)"
    events ||--o{ event_registrations : "receives (event_id)"
    events ||--o{ event_gallery_items : "displays (event_id)"
    media_assets ||--o{ event_gallery_items : "featured_in (media_asset_id)"
    users ||--o{ event_registrations : "registers (user_id)"
    users ||--o{ event_registrations : "checks_in (checked_in_by_id)"

    users ||--o{ announcements : "publishes (author_id)"

    committees ||--o{ applications : "targets (committee_id)"
    users ||--o{ applications : "reviews (reviewed_by_id)"

    users ||--o{ blog_posts : "authors (author_id)"
    blog_categories ||--o{ blog_posts : "categorizes (category_id)"
    blog_posts ||--o{ blog_post_tags : "tagged"
    blog_tags ||--o{ blog_post_tags : "applied"

    users ||--o{ media_assets : "uploads (uploaded_by)"
    users ||--o{ audit_logs : "performs (actor_id)"
    users ||--o{ device_tokens : "registers (user_id)"
    users ||--o{ notifications : "receives (user_id)"
    users ||--o{ notification_campaigns : "broadcasts (created_by_id)"
    notification_campaigns ||--o{ notifications : "delivers (campaign_id)"

    users {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string student_number
        string phone
        string department
        string avatar_url
        Role role
        boolean is_active
        string refresh_token_hash
        timestamp kvkk_consent_at
        timestamp anonymized_at
        timestamp created_at
        timestamp updated_at
    }

    committees {
        uuid id PK
        string name
        string slug UK
        string description
        string icon_name
        uuid lead_id FK
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    committee_members {
        uuid id PK
        uuid committee_id FK
        uuid user_id FK
        string role_title
        boolean is_active
        timestamp joined_at
        timestamp created_at
        timestamp updated_at
    }

    board_members {
        uuid id PK
        uuid user_id FK
        string full_name
        string title
        string department
        string bio
        string avatar_url
        string term
        string linkedin_url
        string github_url
        int sort_order
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    events {
        uuid id PK
        string title
        string slug UK
        string summary
        string description
        string location
        string cover_image_url
        timestamp starts_at
        timestamp ends_at
        int capacity
        EventStatus status
        uuid committee_id FK
        uuid created_by_id FK
        timestamp created_at
        timestamp updated_at
    }

    event_registrations {
        uuid id PK
        uuid event_id FK
        uuid user_id FK
        string qr_token UK
        RegistrationStatus status
        timestamp checked_in_at
        uuid checked_in_by_id FK
        timestamp created_at
        timestamp updated_at
    }

    announcements {
        uuid id PK
        string title
        string slug UK
        string content
        boolean is_pinned
        timestamp published_at
        uuid author_id FK
        timestamp created_at
        timestamp updated_at
    }

    applications {
        uuid id PK
        ApplicationType type
        string full_name
        string email
        string phone
        string student_number
        string department
        string grade
        string motivation
        uuid committee_id FK
        ApplicationStatus status
        string review_note
        uuid reviewed_by_id FK
        timestamp reviewed_at
        timestamp kvkk_consent_at
        timestamp created_at
        timestamp updated_at
    }

    sponsors {
        uuid id PK
        string name
        string logo_url
        string website_url
        string tier
        boolean is_active
        int sort_order
        timestamp created_at
        timestamp updated_at
    }

    blog_categories {
        uuid id PK
        string name
        string slug UK
        string description
        timestamp created_at
    }

    blog_tags {
        uuid id PK
        string name
        string slug UK
        timestamp created_at
    }

    blog_posts {
        uuid id PK
        string title
        string slug UK
        string excerpt
        string content_md
        string cover_image_url
        ContentType content_type
        BlogPostStatus status
        int reading_time_minutes
        uuid author_id FK
        uuid category_id FK
        timestamp published_at
        timestamp created_at
        timestamp updated_at
    }

    blog_post_tags {
        uuid post_id PK,FK
        uuid tag_id PK,FK
    }

    media_assets {
        uuid id PK
        string url
        string mime_type
        int size_bytes
        uuid uploaded_by FK
        string alt_text
        timestamp created_at
        timestamp updated_at
    }

    projects {
        uuid id PK
        string title
        string slug UK
        string summary
        string description
        string github_url
        string live_url
        string cover_image_url
        ProjectStatus status
        uuid committee_id FK
        timestamp created_at
        timestamp updated_at
    }

    event_gallery_items {
        uuid id PK
        uuid event_id FK
        uuid media_asset_id FK
        string caption
        int sort_order
        timestamp created_at
    }

    audit_logs {
        uuid id PK
        uuid actor_id FK
        string action
        string entity_type
        string entity_id
        jsonb metadata
        string ip_hash
        timestamp created_at
    }

    device_tokens {
        uuid id PK
        uuid user_id FK
        string token UK
        DevicePlatform platform
        boolean is_active
        timestamp last_used_at
        timestamp created_at
        timestamp updated_at
    }

    notification_campaigns {
        uuid id PK
        string title
        string body
        NotificationType type
        string target_id
        NotificationCampaignStatus status
        int sent_count
        int failed_count
        timestamp scheduled_at
        timestamp sent_at
        uuid created_by_id FK
        timestamp created_at
        timestamp updated_at
    }

    notifications {
        uuid id PK
        uuid user_id FK
        uuid campaign_id FK
        string title
        string body
        NotificationType type
        string target_id
        boolean is_read
        timestamp read_at
        timestamp created_at
    }
```

---

## 3. Enum Tipleri ve RBAC Tasarımı

RBAC rolleri ve iş akışı durumları, veritabanı seviyesinde geçersiz değer yazılmasını engellemek için PostgreSQL `ENUM` tipleri olarak modellenmiştir:

| Enum | Değerler | Açıklama |
| --- | --- | --- |
| `Role` | `SUPER_ADMIN`, `BOARD_MEMBER`, `EDITOR`, `COMMITTEE_LEAD`, `MEMBER` | Her kullanıcının sistem içi yetki seviyesi (`users.role`). Sabit 5 rol kümesi nedeniyle ayrı bir `roles` lookup tablosu yerine tip güvenli PostgreSQL enum tercih edilmiştir; bu sayede ekstra JOIN maliyeti olmadan NestJS `RolesGuard` ile birebir tip uyumu sağlanır. |
| `BlogPostStatus` | `DRAFT`, `IN_REVIEW`, `PUBLISHED` | Blog yayın yaşam döngüsü (`EDITOR` en fazla `IN_REVIEW` yapabilir; `PUBLISHED` yalnızca `BOARD_MEMBER` / `SUPER_ADMIN`). |
| `ContentType` | `BLOG`, `TECHNICAL_ARTICLE`, `NEWS` | `blog_posts.content_type` üzerinden Blog, Teknik Makale ve Haber içerik ayrımı (varsayılan `BLOG`). |
| `EventStatus` | `UPCOMING`, `ONGOING`, `COMPLETED`, `CANCELLED` | Etkinlik durumu; kayıt yalnızca aktif etkinliklerde kabul edilir. |
| `ProjectStatus` | `PLANNING`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED` | Topluluk projelerinin (`/projeler` vitrini) geliştirme yaşam döngüsü durumu. |
| `RegistrationStatus` | `REGISTERED`, `CANCELLED`, `ATTENDED` | Etkinlik kaydı ve QR yoklama durumu. |
| `ApplicationType` | `MEMBERSHIP`, `COMMITTEE` | Topluluk genel üyeliği veya belirli bir komiteye başvuru türü. |
| `ApplicationStatus` | `PENDING`, `APPROVED`, `REJECTED` | Başvuru inceleme durumu. |
| `DevicePlatform` | `IOS`, `ANDROID` | Mobil push bildirim token'ının ait olduğu işletim sistemi platformu (`device_tokens.platform`). |
| `NotificationType` | `EVENT`, `BLOG`, `NEWS`, `APPLICATION` | Bildirim kategorisi ve mobil uygulama içi deep-link hedef tipi (`notifications.type`, `notification_campaigns.type`). |
| `NotificationCampaignStatus` | `DRAFT`, `SCHEDULED`, `SENT`, `FAILED` | Admin panelinden tetiklenen toplu push bildirim kampanyalarının yaşam döngüsü. |

---

## 4. Tablo Sözlüğü ve Kısıtlar

### 4.1. Kullanıcı ve Organizasyon Tabloları

| Tablo (`@@map`) | Amaç | Öne Çıkan Kısıtlar & İndeksler |
| --- | --- | --- |
| `users` | Üye, editör, komite sorumlusu ve yönetici hesapları | `email` (`UNIQUE`), `role` varsayılan `MEMBER`, `password_hash` ve `refresh_token_hash` asla API yanıtına ham döndürülmez. |
| `committees` | Topluluk komiteleri (Yazılım, Organizasyon, Sponsorluk vb.) | `slug` (`UNIQUE`), `lead_id -> users.id` (`ON DELETE SET NULL`). |
| `committee_members` | Kullanıcıların komite üyelikleri ve komite içi unvanları | `UNIQUE(committee_id, user_id)` ile mükerrer üyelik engellenir; `INDEX(user_id, is_active)` üyenin aktif komitelerini hızlandırır. |
| `board_members` | Dönem bazlı Yönetim Kurulu üyeleri (Hakkımızda / Yönetim sayfası) | `user_id -> users.id` opsiyonel (`ON DELETE SET NULL`), `INDEX(term, is_active, sort_order)` dönem listelemesini hızlandırır. |

### 4.2. Etkinlik, QR Bilet, Duyuru ve Topluluk Tabloları

| Tablo (`@@map`) | Amaç | Öne Çıkan Kısıtlar & İndeksler |
| --- | --- | --- |
| `events` | Hackathon, eğitim, zirve ve teknik etkinlikler | `slug` (`UNIQUE`), `INDEX(status, starts_at)` yaklaşan etkinlik listesi ve geri sayım sorgusu için. |
| `event_registrations` | Web & Mobil ortak etkinlik kayıtları ve kapı QR yoklama kaydı | `qr_token` (`UNIQUE` — CSPRNG 48 karakter hex), `UNIQUE(event_id, user_id)` mükerrer kaydı önler, `INDEX(event_id, status)` yoklama istatistikleri için. |
| `announcements` | Resmi topluluk duyuruları | `slug` (`UNIQUE`), `INDEX(is_pinned, published_at)` sabitlenmiş duyuruları en üstte hızlı sıralar. |
| `applications` | Üyelik ve komite başvuru formları | `INDEX(status, created_at)` bekleyen başvuruların yönetim panelinde filtrelenmesi için. |
| `sponsors` | Ekosistem paydaşları ve sponsorlar | `is_active` ve `sort_order` ile vitrin sıralaması. |

### 4.3. Blog & Teknik Makale CMS Tabloları

| Tablo (`@@map`) | Amaç | Öne Çıkan Kısıtlar & İndeksler |
| --- | --- | --- |
| `blog_categories` | Teknik blog kategorileri | `slug` (`UNIQUE`). |
| `blog_tags` | Makale etiketleri | `slug` (`UNIQUE`). |
| `blog_posts` | Markdown tabanlı blog, teknik makale ve haber içerikleri (`content_type`) + inceleme/yayın akışı | `slug` (`UNIQUE`), `content_type` (`BLOG \| TECHNICAL_ARTICLE \| NEWS`), `INDEX(status, published_at)`, `INDEX(content_type, status, published_at)`. |
| `blog_post_tags` | `blog_posts` ve `blog_tags` arasında N:M bağlantı tablosu | `PRIMARY KEY(post_id, tag_id)`, her iki tarafta `ON DELETE CASCADE`. |

### 4.4. Güvenlik, Medya ve Denetim Tabloları

| Tablo (`@@map`) | Amaç | Öne Çıkan Kısıtlar & İndeksler |
| --- | --- | --- |
| `media_assets` | Blog kapak görselleri, etkinlik afişleri ve sponsor logoları için medya metadata tablosu | `url`, `mime_type`, `size_bytes`, `uploaded_by -> users.id` (`ON DELETE SET NULL`), `alt_text`; `INDEX(uploaded_by, created_at)` ve `INDEX(mime_type, created_at)`. Backend katmanında izinli MIME listesi (`image/webp`, `image/png`, `image/jpeg`, `image/svg+xml`) ve maksimum dosya boyutu (örn. 5 MB) zorunlu tutulur. |
| `audit_logs` | Yönetici aksiyonları, başvuru onayları, blog yayınlama ve QR check-in kayıtları | `INDEX(entity_type, entity_id)`, `INDEX(actor_id, created_at)`, `INDEX(action, created_at)`, `INDEX(created_at)`; ham IP yerine tek yönlü `ip_hash` saklanır. |

### 4.5. Mobil Push Bildirim ve Kampanya Tabloları

| Tablo (`@@map`) | Amaç | Öne Çıkan Kısıtlar & İndeksler |
| --- | --- | --- |
| `device_tokens` | Mobil istemcilerin (iOS & Android) FCM push bildirim token kayıtları | `token` (`UNIQUE`), `platform` (`IOS \| ANDROID`), `is_active` (çıkışta pasifleştirme), `last_used_at`; `INDEX(user_id, is_active)` ve `INDEX(platform, is_active)`. |
| `notification_campaigns` | Tek Merkezi Admin Paneli (`/admin`) üzerinden gönderilen toplu bildirim kampanyaları | `type` (`EVENT \| BLOG \| NEWS \| APPLICATION`), `status` (`DRAFT \| SCHEDULED \| SENT \| FAILED`), `sent_count`, `failed_count`, `created_by_id -> users.id` (`ON DELETE RESTRICT`); `INDEX(status, created_at)`, `INDEX(type, sent_at)`, `INDEX(created_by_id, created_at)`. |
| `notifications` | Kullanıcının mobil uygulama içi Bildirim Merkezi kayıtları | `user_id -> users.id` (`ON DELETE CASCADE`), `campaign_id -> notification_campaigns.id` (`ON DELETE SET NULL`), `type`, `target_id`, `is_read`, `read_at`; `INDEX(user_id, is_read, created_at)`, `INDEX(user_id, created_at)`, `INDEX(campaign_id)`. |

### 4.6. Topluluk Projeleri (Showcase) ve Etkinlik Galerisi Tabloları

| Tablo (`@@map`) | Amaç | Öne Çıkan Kısıtlar & İndeksler |
| --- | --- | --- |
| `projects` | Topluluğun açık kaynak ve öğrenci projeleri (`/projeler` vitrini) | `slug` (`UNIQUE`), `status` (`PLANNING \| IN_PROGRESS \| COMPLETED \| ARCHIVED`), `committee_id -> committees.id` (`ON DELETE SET NULL`); `INDEX(status, created_at)`, `INDEX(committee_id, status)`, `INDEX(title)`. |
| `event_gallery_items` | Geçmiş etkinliklere ait sıralı fotoğraf galerisi kayıtları | `event_id -> events.id` (`ON DELETE CASCADE`), `media_asset_id -> media_assets.id` (`ON DELETE CASCADE`), `UNIQUE(event_id, media_asset_id)`, `INDEX(event_id, sort_order)`, `INDEX(media_asset_id)`. |

---

## 5. QR Bilet & Check-in Veri Bütünlüğü Kuralları

1. **Tekil Kayıt Garantisi:** `event_registrations` üzerindeki `@@unique([eventId, userId])` kısıtı, aynı kullanıcının aynı etkinliğe ikinci kez kayıt olmasını veritabanı seviyesinde engeller.
2. **Tahmin Edilemez Bilet Kodu:** `qr_token` alanı benzersiz (`@unique`) olup uygulama katmanında kriptografik rastgele üreteç (`crypto.randomBytes(24).toString("hex")`) ile üretilir.
3. **Mükerrer Giriş (Replay) Koruması:** Kapıda QR okutulduğunda `status` alanı `REGISTERED` iken atomik olarak `ATTENDED` yapılır ve `checked_in_at` + `checked_in_by_id` yazılır. İkinci okutmada kayıt `ATTENDED` olduğu için yeni giriş engellenir ve ilk giriş zamanı raporlanır.

---

## 6. KVKK Uyumluluğu — Kişisel Veri Koruma, Saklama ve Maskeleme Politikası

6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında `users` ve `applications` tablolarındaki kişisel veriler (`full_name`, `email`, `phone`, `student_number`) aşağıdaki kurallara tabidir:

### 6.1. Kişisel Veri Envanteri ve Saklama Süreleri (Retention)

| Tablo | Kişisel Veri Sütunları | Açık Rıza / Dayanak | Saklama Süresi ve İmha Stratejisi |
| --- | --- | --- | --- |
| `users` | `full_name`, `email`, `phone`, `student_number`, `department` | Üyelik sözleşmesi + `kvkk_consent_at` zaman damgası | Hesap aktif olduğu sürece saklanır. Üyelik iptali veya silme talebinde (KVKK m.7) referans bütünlüğünü bozmamak için kayıt silinmek yerine anonimleştirilir (`anonymized_at = NOW()`, `email = 'deleted-<uuid>@anon.local'`, `phone = NULL`, `student_number = NULL`, `is_active = false`). |
| `applications` | `full_name`, `email`, `phone`, `student_number`, `department`, `motivation` | Başvuru formu aydınlatma metni onayı (`kvkk_consent_at`) | Reddedilen (`REJECTED`) başvurular dönem sonunda (**en geç 6 ay** içinde) anonimleştirilir veya silinir. Onaylanan (`APPROVED`) başvurular üyelik dönemini takiben **1 yıl** sonunda kişisel alanlarından arındırılır. |
| `audit_logs` | `actor_id`, `ip_hash`, `metadata` | Güvenlik & hukuki yükümlülük | Düz istemci IP adresi asla saklanmaz; salt eklenmiş SHA-256 `ip_hash` kaydedilir. `metadata` JSON alanına ham şifre, token, telefon veya öğrenci numarası yazılmaz. |

### 6.2. Minimum Yetki ve Maskeleme Kuralları

- **Herkese Açık (Public) Uç Noktalar:** `/blog`, `/events`, `/committees` yanıtlarında yazar/lider için yalnızca `full_name` ve `avatar_url` döner; `email`, `phone`, `student_number` asla döndürülmez.
- **Admin Liste Görünümleri (`GET /admin/applications`, `GET /admin/events/:id/registrations`):**
  - `COMMITTEE_LEAD`: Yalnızca kendi komitesine ait başvuruları görür; liste görünümünde telefon (`05** *** **89`) ve öğrenci numarası (`202*****12`) maskelenir.
  - `BOARD_MEMBER` ve `SUPER_ADMIN`: Yalnızca başvuru/etkinlik operasyonu için gerekli detay ekranında tam bilgiye erişir; kritik görüntüleme ve durum değişikliği işlemleri `audit_logs` tablosuna yazılır.
  - `EDITOR` ve `MEMBER`: Başka kullanıcıların `applications` veya kişisel `users` kayıtlarına hiçbir koşulda erişemez.

---

## 7. PostgreSQL İndeks Optimizasyon Kararları

Yüksek trafikli web, mobil ve admin sorgularının tam tablo taramasına (`Seq Scan`) düşmemesi için tanımlanan B-Tree indeksleri:

| Tablo | İndeks / Kısıt | Hedef Sorgu ve Optimizasyon Gerekçesi |
| --- | --- | --- |
| `blog_posts` | `UNIQUE(slug)` | `/blog/[slug]` detay sayfasında O(log n) benzersiz slug araması. |
| `blog_posts` | `INDEX(status, published_at)` | `/blog` sayfasında `WHERE status = 'PUBLISHED' ORDER BY published_at DESC` sorgusu. |
| `blog_posts` | `INDEX(content_type, status, published_at)` | Web ve Mobil akışta Blog / Teknik Makale / Haber (`content_type`) bazlı yayınlanmış içerik filtrelemesi. |
| `blog_posts` | `INDEX(category_id, status, published_at)` | `/blog?category=...` kategori filtreli yayınlanmış yazı listesi. |
| `blog_posts` | `INDEX(author_id, status)` | `/admin/blog` ekranında editörün kendi `DRAFT` / `IN_REVIEW` yazılarını listelemesi. |
| `events` | `UNIQUE(slug)` | `/etkinlikler/[slug]` detay sayfası hızlı araması. |
| `events` | `INDEX(status, starts_at)` | Ana sayfa yaklaşan etkinlik geri sayımı (`status = 'UPCOMING' ORDER BY starts_at ASC`). |
| `events` | `INDEX(starts_at, status)` | Tarih aralığına göre etkinlik takvimi ve dönem raporları (`starts_at BETWEEN ... AND status = ...`). |
| `events` | `INDEX(committee_id, status)` | Komite detay sayfasında ilgili komitenin etkinliklerini filtreleme. |
| `event_registrations` | `UNIQUE(qr_token)` | Kapıda QR okutma (`POST /admin/events/:id/check-in`) sırasında anlık bilet doğrulama. |
| `event_registrations` | `UNIQUE(event_id, user_id)` & `INDEX(event_id, status)` | Mükerrer kayıt önleme ve admin yoklama sayaçları (`REGISTERED` vs `ATTENDED`). |
| `event_registrations` | `INDEX(user_id, status)` | Web & Mobil ortak `GET /me/registrations` ("Biletlerim") sorgusunu hızlandırır. |
| `applications` | `INDEX(status, created_at)`, `INDEX(committee_id, status)`, `INDEX(email)` | Bekleyen başvuru kuyruğu, komite bazlı inceleme ve mükerrer başvuru kontrolü. |
| `users` | `UNIQUE(email)` & `INDEX(role, is_active)` | Hızlı login doğrulaması ve aktif yönetici/editör listeleri. |
| `sponsors` | `INDEX(is_active, sort_order)` | Ana sayfa aktif sponsor vitrini sıralaması. |
| `media_assets` | `INDEX(uploaded_by, created_at)` & `INDEX(mime_type, created_at)` | CMS medya kütüphanesinde yükleyen ve dosya türüne göre hızlı filtreleme. |
| `audit_logs` | `INDEX(entity_type, entity_id)`, `INDEX(actor_id, created_at)`, `INDEX(action, created_at)`, `INDEX(created_at)` | Güvenlik denetimi, yönetici bazlı geçmiş incelemesi ve kronolojik log akışı. |
| `device_tokens` | `UNIQUE(token)`, `INDEX(user_id, is_active)`, `INDEX(platform, is_active)` | Tekil FCM token kaydı, kullanıcı çıkışında hızlı pasifleştirme ve aktif cihazlara toplu push gönderimi. |
| `notifications` | `INDEX(user_id, is_read, created_at)`, `INDEX(user_id, created_at)`, `INDEX(campaign_id)` | Mobil Bildirim Merkezi okunmamış sayaç (`is_read = false`), kronolojik listeleme ve kampanya bazlı teslimat takibi. |
| `notification_campaigns` | `INDEX(status, created_at)`, `INDEX(type, sent_at)`, `INDEX(created_by_id, created_at)` | Admin panelinde geçmiş/zamanlanmış push kampanyalarının durum, tür ve yönetici bazlı listelenmesi. |
| `projects` | `UNIQUE(slug)`, `INDEX(status, created_at)`, `INDEX(committee_id, status)`, `INDEX(title)` | `/projeler` vitrini durum/komite filtrelemesi, slug detay araması ve başlık araması. |
| `event_gallery_items` | `UNIQUE(event_id, media_asset_id)`, `INDEX(event_id, sort_order)`, `INDEX(media_asset_id)` | Etkinlik detay sayfasında galeri fotoğraflarının sıralı getirilmesi ve mükerrer görsel eklenmesinin önlenmesi. |
| `events` / `blog_posts` / `announcements` | `INDEX(title)` | Genel arama ve yönetim paneli başlık filtrelemelerinde hızlı indeks erişimi. |

---

## 8. Lokal Veritabanı Kurulum ve Doğrulama Komutları

```bash
# 1. .env.example şablonunu kök ve apps/api içine .env olarak kopyalayıp lokal değerlerinizle doldurun
cp .env.example .env
cp .env apps/api/.env

# 2. PostgreSQL 16 konteynerini ayağa kaldırın
docker compose up -d

# 3. Prisma şemasını doğrulayın, migration ve client üretin
npm run prisma:validate --workspace=@yyu/api
npm run prisma:migrate --workspace=@yyu/api -- --name init_schema
npm run prisma:generate --workspace=@yyu/api

# 4. Örnek başlangıç verilerini (seed) yükleyin
npm run prisma:seed --workspace=@yyu/api
```
