# Backend Gereksinimleri ve Eksik Sözleşme Notları

`origin/main` (`a1c4453`) incelemesine göre önceden eksik olan 5 uç noktanın tamamı (`GET /admin/dashboard`, `GET /admin/events`, `DELETE /admin/events/:id`, `GET /admin/announcements`, `DELETE /admin/announcements/:id`) backend'e eklenmiştir. Ancak tam üretim entegrasyonu için aşağıdaki iyileştirmeler önerilir:

1. **Tekil Admin Blog Detayı (`GET /admin/blog/posts/:id`):**
   - Mevcut `GET /admin/blog/posts` listesi `excerpt` ve `contentMd` alanlarını döndürmemektedir ve `:id` bazlı admin detay uç noktası yoktur. Editör ve önizleme sayfalarının canlı veritabanından açılabilmesi için bu uç nokta gereklidir.
2. **Dashboard Rol Kapsamlaması (`GET /admin/dashboard`):**
   - `AdminController.getDashboard()` şu anda `SUPER_ADMIN`, `BOARD_MEMBER`, `EDITOR` ve `COMMITTEE_LEAD` rollerinin tamamına global sayıları ve `recentAuditLogs` verisini döndürmektedir. `EDITOR` için yalnızca kendi yazı sayılarının döndürülmesi ve `audit_logs:view` yetkisi olmayan rollere `recentAuditLogs` gönderilmemesi önerilir.
3. **Sunucu Taraflı Blog Filtre & Sıralama Parametreleri:**
   - `PaginationQueryDto` şu anda yalnızca `page`, `limit`, `search` içermektedir. `status`, `categoryId` ve `sort` parametrelerinin backend'e eklenmesi büyük veri setlerinde doğru sayfalama sağlar.
4. **Duyuru Güncelleme & Sabitleme (`PATCH /admin/announcements/:id`):**
   - Duyuru oluşturma (`POST`) ve silme (`DELETE`) mevcuttur; düzenleme veya sabitleme (`isPinned`) güncellemesi için `PATCH` uç noktası bulunmamaktadır.
5. **HttpOnly Cookie Oturumu & Tarihsel Başvuru Analitiği:**
   - Web panelinde sayfa yenilemelerinde oturumun güvenli biçimde korunması için HttpOnly cookie tabanlı oturum veya sunucu-yönetimli BFF oturumu; `ApplicationAnalyticsChart` için ise tarihsel `createdAt` gruplama uç noktası önerilir.


---

## Faz 10.2 Güncelleme Notları
- **5. madde (HttpOnly Cookie Oturumu):** Frontend tarafında Next.js BFF Route Handler'ları (`/api/admin/auth/*`) ile `HttpOnly` refresh token çerezi olarak çözüldü. Tarihsel başvuru analitiği uç noktası backend tarafında hâlâ beklenmektedir.
- **Ek Backend Notu (`applications` & `audit-logs`):** `PaginationQueryDto` üzerinde `search` parametresi kabul edilmesine rağmen `listApplications` ve `listAuditLogs` servisleri sunucu taraflı arama/tarih/kategori filtrelemesi uygulamamaktadır; bu nedenle arama/filtreleme yalnızca mevcut sayfa içinde istemci tarafında çalışmaktadır.
- **Başvuru Onayı:** `PATCH /admin/applications/:id` yalnızca `Application.status` ve `reviewNote` alanlarını günceller; otomatik `User` / üyelik hesabı oluşturmaz.


---

## Faz 11 Güncellemesi (`2f5a93b` Sonrası Durum)
- **2. madde (`GET /admin/dashboard` audit log kapsamı):** **`RESOLVED`** — Backend `2f5a93b` ile `recentAuditLogs` artık yalnızca `SUPER_ADMIN` ve `BOARD_MEMBER` rollerine döndürülmektedir.
- **KVKK Başvuru Maskelemesi (`COMMITTEE_LEAD`):** **`RESOLVED`** — `2f5a93b` ile komite liderlerine `maskEmail`, `maskPhone`, `maskStudentNumber` uygulanmaktadır.
- **Kalan Açık Maddeler:** `GET /admin/blog/posts/:id`, `PATCH /admin/announcements/:id`, `applications`/`audit-logs` sunucu taraflı arama/filtreleme ve tarihsel başvuru analitiği uç noktası.
