# Admin Paneli RBAC Yetki Matrisi

Frontend izinleri [permissions.ts](../src/lib/admin/permissions.ts) dosyasında merkezileştirilmiştir ve varsayılan reddetme (*deny-by-default*) ilkesini uygular.

| Yetki Anahtarı | `SUPER_ADMIN` | `BOARD_MEMBER` | `EDITOR` | `COMMITTEE_LEAD` | `MEMBER` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `admin:access` | Evet | Evet | Evet | Evet | Hayır (403) |
| `blog:view` | Evet | Evet | Evet (Yalnızca kendi yazıları) | Hayır | Hayır |
| `blog:create` | Evet | Evet | Evet | Hayır | Hayır |
| `blog:edit` | Evet | Evet | Evet (Yalnızca kendi yazıları) | Hayır | Hayır |
| `blog:publish` | Evet | Evet | Hayır | Hayır | Hayır |
| `blog:delete` | Evet | Evet | Hayır | Hayır | Hayır |
| `events:manage` | Evet | Evet | Hayır | Evet | Hayır |
| `events:delete` | Evet | Evet | Hayır | Hayır | Hayır |
| `announcements:create` | Evet | Evet | Hayır | Evet | Hayır |
| `announcements:delete` | Evet | Evet | Hayır | Hayır | Hayır |
| `applications:view` | Evet | Evet | Hayır | Evet | Hayır |
| `applications:review` | Evet | Evet | Hayır | Hayır | Hayır |
| `audit_logs:view` | Evet | Evet | Hayır | Hayır | Hayır |


---

## Faz 10.2 Canlı API Rol Doğrulaması (`yyu_admin_local_dev`)

| Rol (Seed Hesabı) | Dashboard | Blog CMS | Etkinlikler | Duyurular | Başvurular | Denetim Kayıtları |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `SUPER_ADMIN` | `200` | `200` | `200` | `200` | `200` | `200` |
| `BOARD_MEMBER` | `200` | `200` | `200` | `200` | `200` | `200` |
| `EDITOR` | `200` | `200` | `403` | `403` | `403` | `403` |
| `COMMITTEE_LEAD` | `200` | `403` | `200` | `200` | `200` | `403` |
| `MEMBER` | `403` | `403` | `403` | `403` | `403` | `403` |


---

## Faz 11 (`2f5a93b`) Güvenlik Kapsamı Güncellemesi
- `Dashboard` (`GET /admin/dashboard`): `recentAuditLogs` verisi backend tarafında yalnızca `SUPER_ADMIN` ve `BOARD_MEMBER` rollerine döndürülür (`EDITOR` ve `COMMITTEE_LEAD` için boş dizi `[]`).
- `Applications` (`GET /admin/applications`): `COMMITTEE_LEAD` yalnızca lideri olduğu komite başvurularını görür; `email`, `phone` ve `studentNumber` alanları KVKK gereği backend'de maskelenir.
