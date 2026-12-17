# E-posta (SMTP) Yapılandırma Kılavuzu

## 1. Ortam Değişkenleri (`.env` / `apps/api/.env`)
Gerçek parola ve gizli anahtarları **asla** Git'e eklemeyin. `.env.example` şablonunu kullanın:

```env
WEB_APP_URL=http://localhost:3000
MAIL_ENABLED=false
MAIL_HOST=localhost
MAIL_PORT=1025
MAIL_SECURE=false
MAIL_USER=
MAIL_PASSWORD=
MAIL_FROM="YYÜ Teknoloji Topluluğu <noreply@yyuteknoloji.org>"
```

## 2. Yerel Geliştirme (Windows PowerShell + Mailpit / Yerel SMTP)
- `MAIL_ENABLED=false` olduğunda e-posta gönderimleri yerel geliştirme modunda `EmailDelivery.status = SKIPPED` olarak kaydedilir ve ham aktivasyon/sıfırlama tokenları loglara yazılmaz.
- Yerel SMTP testi için Mailpit veya uyumlu bir yerel SMTP sunucusunu `1025` portunda çalıştırıp `MAIL_ENABLED=true`, `MAIL_HOST=127.0.0.1`, `MAIL_PORT=1025` ayarlayabilirsiniz.
- Production ortamında `MAIL_ENABLED=true` ve geçerli SMTP kimlik bilgileri yoksa sistem sahte başarı üretmez; `EmailDelivery.status = FAILED` olarak kaydeder.

## 3. Kurumsal Şablonlar (`apps/api/src/mail/mail.templates.ts`)
- `APPLICATION_RECEIVED`
- `APPLICATION_APPROVED_ACTIVATION`
- `APPLICATION_REJECTED` (iç yönetici notları dışarı gönderilmez)
- `ACTIVATION_RESEND`
- `PASSWORD_RESET`
- `PASSWORD_CHANGED`
- `MEMBERSHIP_ACTIVATED`
