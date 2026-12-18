# Hesap Aktivasyon Sistemi (`/hesap-aktivasyonu`)

## Güvenlik Özellikleri
- Tokenlar `crypto.randomBytes(32).toString("base64url")` ile üretilir ve veritabanında yalnızca **SHA-256 hash** (`token_hash`) olarak saklanır.
- Tek kullanımlıktır ve **24 saat** geçerlidir.
- Yeni aktivasyon bağlantısı üretildiğinde önceki kullanılmamış bağlantılar `revokedAt` ile geçersiz kılınır.
- Frontend `/hesap-aktivasyonu` sayfası tokenı okuduktan hemen sonra `window.history.replaceState` ile URL çubuğundan temizler.
- Aynı e-posta ile mevcut bir `User` kaydı varsa, mevcut parolası veya rolü değiştirilmez; kullanıcıdan mevcut parolasıyla hesap sahipliğini doğrulaması istenir.
- Başarılı aktivasyon atomik `$transaction` (`updateMany` ile `usedAt: null, revokedAt: null, expiresAt > now` kontrolü) ile tamamlanır.
