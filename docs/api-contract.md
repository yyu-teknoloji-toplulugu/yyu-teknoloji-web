# API Sözleşmesi (`docs/api-contract.md`)

**Base URL:** `http://localhost:4000/api/v1`  
**Swagger UI:** `http://localhost:4000/api/docs`

Tüm başarılı yanıtlar standart zarf içinde döner:

```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
}
```

---

## 1. Auth (`/auth`)
- `POST /auth/register` — Yeni üye kaydı (`MEMBER`)
- `POST /auth/login` — Giriş (`accessToken`, `refreshToken`, `user`)
- `POST /auth/refresh` — Refresh token yenileme
- `POST /auth/logout` — Çıkış (Bearer)
- `GET /auth/me` — Aktif kullanıcı profili (Bearer)

## 2. Topluluk Çekirdek Uç Noktaları
- `GET /committees` — Aktif komiteler
- `GET /committees/:slug` — Komite detayı
- `GET /events` — Etkinlik listesi (`?status=UPCOMING&page=1&limit=10`)
- `GET /events/:slug` — Etkinlik detayı
- `GET /announcements` — Duyurular (pinlenmiş üstte)
- `GET /sponsors` — Aktif sponsorlar
- `POST /applications` — Topluluk / Komite başvurusu

## 3. Blog & Teknik Makaleler (`/blog`)
- `GET /blog/posts` — Yayınlanmış yazılar (`?category=...&tag=...&search=...&contentType=...&page=1`)
- `GET /blog/posts/:slug` — Yazı detayı (`contentMd`, `author`, `readingTimeMinutes`, `tags`)
- `GET /blog/categories` — Kategoriler
- `GET /blog/tags` — Etiketler

## 4. Etkinlik Kayıt, Mobil QR Bilet & Admin Check-in
- `POST /events/:id/register` (Bearer) — Kayıt oluşturur ve benzersiz `qrToken` + `qrPayload` (`YYU-EVT:<eventId>:<qrToken>`) döner:
```json
{
  "success": true,
  "data": {
    "id": "reg-uuid",
    "eventId": "evt-uuid",
    "qrToken": "48-char-hex-token",
    "qrPayload": "YYU-EVT:evt-uuid:48-char-hex-token",
    "status": "REGISTERED"
  }
}
```
- `GET /me/registrations` (Bearer — **Web & Mobil Ortak**) — Üyenin kayıtlı etkinlikleri ve QR biletleri
- `POST /admin/events/:id/check-in` (Bearer: `SUPER_ADMIN | BOARD_MEMBER | COMMITTEE_LEAD`) — Kapıda QR doğrulama:
```json
{
  "success": true,
  "data": {
    "alreadyCheckedIn": false,
    "status": "ATTENDED",
    "checkedInAt": "2026-12-25T10:15:00.000Z",
    "attendee": {
      "id": "user-uuid",
      "fullName": "Ahmet Yılmaz",
      "email": "ahmet@yyu.edu.tr",
      "department": "Bilgisayar Mühendisliği"
    }
  }
}
```

## 5. Admin CMS (`/admin`, Bearer + RBAC)
- `GET /admin/dashboard` (`SUPER_ADMIN | BOARD_MEMBER | EDITOR | COMMITTEE_LEAD`) — özet sayaçlar (`totalEvents`, `upcomingEvents`, `pendingApplications`, `blog: { draft, inReview, published }`, `totalAnnouncements`, `activeMembers`); `recentAuditLogs` **yalnızca `SUPER_ADMIN` ve `BOARD_MEMBER` için** doldurulur (`EDITOR` ve `COMMITTEE_LEAD` için boş `[]` döner).
- `GET /admin/blog/posts` (`SUPER_ADMIN | BOARD_MEMBER | EDITOR`)
- `GET /admin/blog/posts/:id` (`SUPER_ADMIN | BOARD_MEMBER | EDITOR` — `EDITOR` sadece kendi yazısını görür)
- `POST /admin/blog/posts` (`SUPER_ADMIN | BOARD_MEMBER | EDITOR`)
- `PATCH /admin/blog/posts/:id` (`EDITOR` sadece kendi yazısını düzenler, `PUBLISHED` yapamaz)
- `DELETE /admin/blog/posts/:id` (`SUPER_ADMIN | BOARD_MEMBER`)
- `GET /admin/events`, `POST /admin/events`, `PATCH /admin/events/:id` (`SUPER_ADMIN | BOARD_MEMBER | COMMITTEE_LEAD`)
- `DELETE /admin/events/:id` (`SUPER_ADMIN | BOARD_MEMBER`)
- `GET /admin/announcements`, `POST /admin/announcements`, `PATCH /admin/announcements/:id` (`SUPER_ADMIN | BOARD_MEMBER | COMMITTEE_LEAD`)
- `DELETE /admin/announcements/:id` (`SUPER_ADMIN | BOARD_MEMBER`)
- `GET /admin/applications` (`SUPER_ADMIN | BOARD_MEMBER | COMMITTEE_LEAD` — `COMMITTEE_LEAD` yalnızca lideri olduğu komitenin başvurularını KVKK maskeli görür)
- `PATCH /admin/applications/:id` (`SUPER_ADMIN | BOARD_MEMBER`)
- `GET /admin/audit-logs` (`SUPER_ADMIN | BOARD_MEMBER`)
