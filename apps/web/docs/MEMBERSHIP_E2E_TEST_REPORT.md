# Faz 09.6 Üyelik, Aktivasyon, E-posta & QR E2E Test Raporu

**Tarih:** 2026-12-18  
**Branch:** `feat/membership-account-activation`  
**Genel Durum:** **READY WITH LIMITATIONS** (Yerel SMTP & headless emülasyon geçti; gerçek dış SMTP ve fiziksel cihaz testleri kullanıcı ortamına bağlı olarak `NOT TESTED`.)

| Test | Kapsam | Durum | Gözlem |
| :--- | :--- | :--- | :--- |
| TEST A | Başvuru → Onay → Yerel SMTP → Aktivasyon → Giriş → Etkinlik Kaydı → PNG/PDF → QR Decode → Admin Check-in (`ATTENDED`) + AuditLog | **PASS** | `delivery=SENT`, `pdfBytes=80693`, `regStatus=ATTENDED`, `auditFound=true` |
| TEST B | Reddedilen başvuru | **PASS** | `membershipStatus=NONE`, aktivasyon/kayıt engelli |
| TEST C | Onaysız/bekleyen açık kayıt hesabı (`POST /auth/register`) | **PASS** | `POST /events/:id/register` HTTP `403` |
| TEST D | Süresi dolmuş aktivasyon → red → yeniden gönderim | **PASS** | `expiredStatus=400`, `newVerifyStatus=201` |
| TEST E | Kullanılmış aktivasyon bağlantısı tekrarı | **PASS** | HTTP `400` |
| TEST F | Parola sıfırlama (eski refresh/parola geçersiz, yeni parola giriş) | **PASS** | `oldRefresh=401`, `oldPwLogin=401`, `newPwOk=true` |
| TEST G | Askıya alınmış üyelik (`SUSPENDED`) | **PASS** | Etkinlik kaydı HTTP `403` |
| TEST H | Eşzamanlı QR check-in (iki görevli aynı anda) | **PASS** | `already=[false,true]`, `sameTs=true`, `auditCount=1` |
| TEST I | Eşzamanlı son kontenjan (`capacity=1`) | **PASS** | `statuses=[201,400]`, `dbCount=1` |
| TEST J | Mevcut kullanıcı hesabı sahiplik doğrulaması | **PASS** | `existingAccount=true`, `compStatus=201`, `linkedUserId=true` |
| TEST K | SMTP hatası dayanıklılığı ve tekrar gönderim | **PASS** | `approvalStatus=APPROVED`, `initialDelivery=FAILED`, `retryDelivery=SENT` |
| TEST L | Regresyon (Ana sayfa, Blog, Etkinlikler, Duyurular, Admin, Üyeler, Biletlerim, Check-in) | **PASS** | `PAGE_ERRORS=0`, `TEST_DATA_CLEANED_UP=1` |
| Ek | Gerçek dış SMTP teslimatı | **NOT TESTED** | Yerel SMTP test sunucusu (`127.0.0.1:2525`) ile doğrulandı; gerçek SMTP kimlik bilgileri kullanıcı tarafından sağlanmalıdır. |
| Ek | Fiziksel akıllı telefon donanım/kamera testi | **NOT TESTED** | Masaüstü & mobil (`390×844`) emülasyonla doğrulandı. |

## Windows PowerShell Yerel Çalıştırma Adımları
```powershell
npm.cmd run prisma:generate --workspace=@yyu/api
npx --workspace=@yyu/api prisma migrate deploy --schema=prisma/schema.prisma
npm.cmd run build:api
npm.cmd run start --workspace=@yyu/api
npm.cmd run dev:web
```
