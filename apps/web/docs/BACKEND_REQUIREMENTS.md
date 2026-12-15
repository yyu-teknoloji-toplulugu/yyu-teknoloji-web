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
