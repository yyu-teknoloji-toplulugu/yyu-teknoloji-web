# Admin Paneli RBAC Yetki Matrisi

Frontend izinleri [permissions.ts](file:///c:/Users/baran/Projeler/yyu-teknoloji-web/apps/web/src/lib/admin/permissions.ts) dosyasında merkezileştirilmiştir ve varsayılan reddetme (*deny-by-default*) ilkesini uygular.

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
