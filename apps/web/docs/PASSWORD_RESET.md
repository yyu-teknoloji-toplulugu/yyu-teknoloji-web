# Parola Sıfırlama Sistemi (`/sifremi-unuttum` ve `/sifre-sifirla`)

## Akış ve Güvenlik
1. Kullanıcı `/sifremi-unuttum` üzerinden e-posta adresini girer (`POST /api/v1/auth/forgot-password`).
2. Hesap varlığını dışarı sızdırmamak için her durumda aynı genel yanıt döner: *"Bu e-posta adresiyle eşleşen bir hesap varsa parola sıfırlama bağlantısı gönderilecektir."*
3. Aktif kullanıcı için **30 dakika** geçerli, tek kullanımlık SHA-256 hash'li `PasswordResetToken` oluşturulur ve `PASSWORD_RESET` e-postası gönderilir.
4. Kullanıcı `/sifre-sifirla?token=...` üzerinden yeni parolasını belirlediğinde (`POST /api/v1/auth/reset-password`):
   - Token atomik olarak tüketilir (`usedAt = now`).
   - Parola `bcryptjs` (12 round) ile hash'lenir.
   - `User.refreshTokenHash = null` yapılarak önceki tüm aktif oturumlar sonlandırılır.
   - `PASSWORD_RESET` audit logu ve `PASSWORD_CHANGED` güvenlik e-postası oluşturulur.
