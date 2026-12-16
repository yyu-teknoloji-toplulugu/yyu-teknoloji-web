# Van YYÜ Teknoloji Topluluğu — Yerel Geliştirme Ortamı Rehberi (Windows 11)

Bu rehber, **Next.js (Frontend)**, **NestJS (Backend API)** ve **PostgreSQL + Prisma (Veritabanı)** katmanlarını Windows 11 bilgisayarınızda **güvenli ve izole** bir şekilde ayağa kaldırmak için hazırlanmıştır.

> [!IMPORTANT]
> Bu projede ekip arkadaşlarımızın verilerini korumak için **asla** paylaşılan veya üretim (production) veritabanlarına bağlanmayın ve `.env` dosyalarını GitHub'a yüklemeyin (`.gitignore` içinde engellenmiştir).

---

## 1. Mevcut Ortam Durumu ve Gerekli Araçlar

| Araç | Gereksinim | Mevcut Durum (Son Kontrol) | Not |
| :--- | :--- | :--- | :--- |
| **Node.js** | `>= 20.0.0` | Kurulu (`v22.23.5`) | Hazır |
| **npm** | Workspace desteği | Kurulu (`10.9.9`) | PowerShell'de `npm.cmd` kullanın |
| **Git** | Sürüm kontrolü | Kurulu (`2.56.1.windows.2`) | Hazır |
| **Docker Desktop** | `postgres:16-alpine` (Önerilen) | Kurulu değil | Seçenek A için kurulmalı |
| **PostgreSQL (Yerel)** | PostgreSQL 16+ (`psql`, `pg_isready`) | Kurulu (`PostgreSQL 19`) — `C:\Users\baran\pgdata-yyu-dev` | `yyu_admin_local_dev` izole veritabanı aktif |

---

## 2. Veritabanı Kurulum Seçenekleri

Yerel geliştirme için iki yöntemden **birini** seçin (ekibin `docker-compose.yml` dosyasıyla birebir uyumlu olduğu için **Seçenek A** önerilir).

### Seçenek A: Docker Desktop ile PostgreSQL (Önerilen)

1. [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/) uygulamasını kurun ve başlatın (WSL 2 altyapısı ile).
2. Kurulum sonrası PowerShell'de doğrulayın:
   ```powershell
   docker --version
   docker compose version
   ```
3. Kök dizinde `.env` dosyanızı oluşturduktan sonra veritabanı konteynerini başlatın:
   ```powershell
   docker compose up -d
   docker compose ps
   ```
   > `docker-compose.yml` dosyası `postgres:16-alpine` imajını `yyu-teknoloji-postgres` adıyla ve `5432` portuyla başlatır.

### Seçenek B: Windows'a Doğrudan PostgreSQL Kurulumu (Docker Olmadan)

Docker kullanmak istemiyorsanız:
1. [PostgreSQL Windows Installer](https://www.postgresql.org/download/windows/) üzerinden PostgreSQL 16 veya 17 kurun. (Mevcut `C:\Program Files\PostgreSQL\19\data` klasörüne dokunmayın.)
2. Kurulum sırasında `psql` ve `pg_isready` araçlarının bulunduğu `bin` klasörünü Windows `PATH` ortam değişkenine ekleyin.
3. Kurulum sonrası servisi ve portu kontrol edin:
   ```powershell
   Get-Service *postgres*
   pg_isready -h localhost -p 5432
   ```
4. Mevcut hiçbir veritabanını silmeden yalnızca bu proje için izole bir kullanıcı ve veritabanı oluşturun:
   ```sql
   CREATE USER yyu_dev WITH PASSWORD 'BURAYA_GUCLU_YEREL_SIFRE';
   CREATE DATABASE yyu_admin_local_dev OWNER yyu_dev;
   ```

---

## 3. Ortam Değişkenleri (`.env`) Kurulumu

Kök dizindeki `.env.example` dosyasını `.env` olarak kopyalayın:

```powershell
Copy-Item .env.example .env
```

Ardından `.env` dosyasını açıp yalnızca **kendi yerel geliştirme değerlerinizle** doldurun:

| Değişken Adı | Açıklama | Örnek / Kural |
| :--- | :--- | :--- |
| `NODE_ENV` | Çalışma ortamı | `development` |
| `POSTGRES_USER` | PostgreSQL kullanıcı adı | `yyu_dev` |
| `POSTGRES_PASSWORD` | Yerel veritabanı şifresi | Güçlü bir yerel şifre belirleyin |
| `POSTGRES_DB` | Veritabanı adı | Docker için `yyu_teknoloji`, yerel PG için `yyu_admin_local_dev` |
| `POSTGRES_PORT` | PostgreSQL portu | `5432` |
| `DATABASE_URL` | Prisma bağlantı adresi | `postgresql://<USER>:<PASS>@localhost:5432/<DB>?schema=public` |
| `SEED_DEFAULT_PASSWORD` | Örnek kullanıcıların yerel şifresi | **En az 12 karakter** olmalı (`seed.ts` zorunlu tutar) |
| `API_PORT` | NestJS API portu | `4000` |
| `CORS_ORIGIN` | İzin verilen frontend adresi | `http://localhost:3000` |
| `JWT_SECRET` | JWT imzalama anahtarı | **En az 32 karakter** rastgele yerel anahtar |
| `JWT_EXPIRES_IN` | Token geçerlilik süresi | `1d` |
| `NEXT_PUBLIC_API_URL` | Frontend'in bağlanacağı API adresi | `http://localhost:4000/api/v1` |

> [!CAUTION]
> `.env` dosyasındaki şifreleri ve `JWT_SECRET` değerini hiçbir zaman Git'e eklemeyin, ekran görüntüsüyle paylaşmayın veya dokümanlara yazmayın.

---

## 4. Bağımlılıklar, Prisma Migration ve Seed İşlemleri

Veritabanınız çalışır duruma geldikten ve `.env` dosyasını oluşturduktan sonra kök dizinde (`c:\Users\baran\Projeler\yyu-teknoloji-web`) sırasıyla şu komutları çalıştırın:

```powershell
# 1. Monorepo bağımlılıklarını yükleyin (@yyu/api ve @yyu/web)
npm.cmd install

# 2. Prisma şemasını doğrulayın ve TypeScript istemcisini üretin
npm.cmd run prisma:validate
npm.cmd run prisma:generate

# 3. Mevcut migration'ları güvenli (yıkıcı olmayan) şekilde uygulayın
npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma

# 4. Örnek başlangıç verilerini (komiteler, etkinlikler, blog, kullanıcılar) yükleyin
npm.cmd run prisma:seed --workspace=@yyu/api
```

> [!WARNING]
> Veri kaybını önlemek için `prisma migrate reset`, `prisma db push --force-reset` veya `docker compose down -v` komutlarını **kullanmayın**.

### Seed Sonrası Oluşan Test Kullanıcıları (`apps/api/prisma/seed.ts`)

Tüm test hesaplarının şifresi yerel `.env` dosyanızdaki `SEED_DEFAULT_PASSWORD` değeridir:

| E-posta | Rol | Ad Soyad |
| :--- | :--- | :--- |
| `admin@yyuteknoloji.org` | `SUPER_ADMIN` | Barış Someroğlu |
| `yonetim@yyuteknoloji.org` | `BOARD_MEMBER` | Zeynep Gülsoy |
| `komite@yyuteknoloji.org` | `COMMITTEE_LEAD` | Serhat Pulat |
| `editor@yyuteknoloji.org` | `EDITOR` | Medine Akıncı |
| `uye@yyuteknoloji.org` | `MEMBER` | Baran Öztunç |

---

## 5. Uygulamayı Başlatma ve Durdurma

Backend ve Frontend ayrı PowerShell pencerelerinde çalıştırılır:

### 1. Terminal — Backend API (`apps/api`)
```powershell
npm.cmd run dev:api
```
- API Adresi: `http://localhost:4000/api/v1`
- Swagger Dokümantasyonu: `http://localhost:4000/api/docs`

### 2. Terminal — Frontend Web (`apps/web`)
```powershell
npm.cmd run dev:web
```
- Ana Sayfa: `http://localhost:3000`
- Yönetici Girişi: `http://localhost:3000/admin/login`

### Durdurma
- Her iki terminalde `Ctrl + C` tuşlarına basarak sunucuları kapatabilirsiniz.
- Docker kullanıyorsanız konteyneri veriyi silmeden durdurmak için:
  ```powershell
  docker compose stop
  ```

---

## 6. Sık Karşılaşılan Sorunlar ve Çözümleri

- **`P1012: Environment variable not found: DATABASE_URL`**: Kök dizinde `.env` dosyası yoktur veya `DATABASE_URL` tanımlanmamıştır. `.env.example` dosyasından `.env` oluşturun.
- **`Cannot find module '@prisma/client'`**: `npm.cmd install` ve `npm.cmd run prisma:generate` komutlarını çalıştırın.
- **`SEED_DEFAULT_PASSWORD ... en az 12 karakter`**: `.env` içindeki `SEED_DEFAULT_PASSWORD` değerini en az 12 karakter yapın.
- **CORS hatası**: `.env` içinde `CORS_ORIGIN=http://localhost:3000` ve `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1` değerlerinin eşleştiğinden emin olun.
- **Port (`3000`, `4000`, `5432`) çakışması**: İlgili portu kullanan işlemi görmek için:
  ```powershell
  Get-NetTCPConnection -LocalPort 3000,4000,5432 -ErrorAction SilentlyContinue
  ```
- **Next.js önbellek/chunk hatası (`Cannot find module './xxx.js'`)**: `apps/web/.next` klasörünü silip `npm.cmd run dev:web` komutunu yeniden başlatın.
