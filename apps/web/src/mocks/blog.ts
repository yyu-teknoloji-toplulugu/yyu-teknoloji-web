import type { BlogCategory, BlogPostDetail, BlogTag } from "@/types/blog";

export const mockBlogCategories: BlogCategory[] = [
  {
    id: "cat-software",
    name: "Yazılım Geliştirme",
    slug: "yazilim-gelistirme",
    description:
      "Modern web, mobil ve backend mimarileri üzerine teknik rehberler.",
  },
  {
    id: "cat-security",
    name: "Siber Güvenlik",
    slug: "siber-guvenlik",
    description:
      "Uygulama güvenliği, OWASP pratikleri ve CTF çözüm notları.",
  },
  {
    id: "cat-ai",
    name: "Yapay Zekâ & Veri",
    slug: "yapay-zeka",
    description:
      "Makine öğrenmesi, veri analizi ve üretken yapay zekâ temelleri.",
  },
  {
    id: "cat-design",
    name: "Tasarım & UI/UX",
    slug: "tasarim-ux",
    description:
      "Tasarım sistemleri, erişilebilirlik ve kullanıcı deneyimi rehberleri.",
  },
];

export const mockBlogTags: BlogTag[] = [
  { id: "tag-nextjs", name: "Next.js", slug: "nextjs" },
  { id: "tag-typescript", name: "TypeScript", slug: "typescript" },
  { id: "tag-nestjs", name: "NestJS", slug: "nestjs" },
  { id: "tag-prisma", name: "Prisma", slug: "prisma" },
  { id: "tag-owasp", name: "OWASP", slug: "owasp" },
  { id: "tag-python", name: "Python", slug: "python" },
  { id: "tag-uiux", name: "UI/UX", slug: "ui-ux" },
  { id: "tag-git", name: "Git", slug: "git" },
  { id: "tag-seo", name: "SEO", slug: "seo" },
];

export const mockBlogPosts: BlogPostDetail[] = [
  {
    id: "post-1",
    slug: "nextjs-app-router-ile-seo-dostu-mimari",
    title: "Next.js App Router ile SEO Dostu Kurumsal Web Mimarisi",
    excerpt:
      "Sunucu bileşenleri, dinamik generateMetadata kullanımı ve OpenGraph yapılandırmasıyla arama motorları için hızlı sayfalar nasıl kurulur?",
    coverImageUrl: null,
    contentType: "TECHNICAL_ARTICLE",
    status: "PUBLISHED",
    readingTimeMinutes: 6,
    publishedAt: "2026-12-12T10:30:00+03:00",
    updatedAt: "2026-12-12T10:30:00+03:00",
    author: {
      id: "author-baran",
      fullName: "Baran Öztunç",
      avatarUrl: null,
      department: "Yazılım Geliştirme Komitesi · Frontend",
    },
    category: {
      id: "cat-software",
      name: "Yazılım Geliştirme",
      slug: "yazilim-gelistirme",
    },
    tags: [
      { id: "tag-nextjs", name: "Next.js", slug: "nextjs" },
      { id: "tag-typescript", name: "TypeScript", slug: "typescript" },
      { id: "tag-seo", name: "SEO", slug: "seo" },
    ],
    contentMd: `## Neden Sunucu Bileşenleri (RSC)?

Next.js App Router varsayılan olarak tüm bileşenleri **React Server Components** olarak çalıştırır. Bu yaklaşım tarayıcıya giden JavaScript paketini küçültür ve ilk içerikli boyama (FCP) süresini belirgin biçimde iyileştirir.

- Veri çekme işlemleri doğrudan sunucuda tamamlanır.
- Arama motoru botları tam HTML çıktısını anında görür.
- Hassas ortam değişkenleri istemci paketine sızmaz.

## Dinamik Metadata ve OpenGraph

Her makale sayfası kendi başlığı, özeti ve sosyal medya önizleme kartına sahip olmalıdır. App Router içinde \`generateMetadata\` fonksiyonu ile slug bazlı meta etiketleri üretebiliriz:

\`\`\`ts
export async function generateMetadata({ params }: Props) {
  const post = await getBlogPostBySlug(slug);
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title },
  };
}
\`\`\`

### Tekrarlanan İstekleri Önleme

Aynı sayfa içinde hem \`generateMetadata\` hem de sayfa bileşeni veriye ihtiyaç duyduğunda React \`cache()\` sarmalayıcısı kullanarak gereksiz ağ çağrılarını tekilleştirebilirsiniz.

> İyi bir SEO altyapısı sonradan eklenen bir eklenti değil, temiz semantik HTML ve hızlı sayfa mimarisinin doğal sonucudur.`,
  },
  {
    id: "post-2",
    slug: "web-uygulamalarinda-xss-korumasi-ve-guvenli-markdown",
    title: "Web Uygulamalarında XSS Koruması ve Güvenli Markdown İşleme",
    excerpt:
      "Topluluk blog platformlarında kullanıcı üretimi içerikleri güvenli şekilde render etmek, tehlikeli URL şemalarını engellemek ve OWASP ilkelerini uygulamak.",
    coverImageUrl: null,
    contentType: "TECHNICAL_ARTICLE",
    status: "PUBLISHED",
    readingTimeMinutes: 7,
    publishedAt: "2026-12-09T15:00:00+03:00",
    updatedAt: "2026-12-10T09:15:00+03:00",
    author: {
      id: "author-baris",
      fullName: "Barış Someroğlu",
      avatarUrl: null,
      department: "Proje Lideri · Siber Güvenlik & QA",
    },
    category: {
      id: "cat-security",
      name: "Siber Güvenlik",
      slug: "siber-guvenlik",
    },
    tags: [
      { id: "tag-owasp", name: "OWASP", slug: "owasp" },
      { id: "tag-typescript", name: "TypeScript", slug: "typescript" },
    ],
    contentMd: `## Stored XSS Riski Neden Kritiktir?

Blog ve içerik yönetim sistemlerinde yazarların girdiği metinler tüm ziyaretçilerin tarayıcısında görüntülenir. Eğer ham HTML doğrulama olmadan DOM'a enjekte edilirse **Stored XSS** zafiyeti oluşur.

## Güvenli Render Stratejileri

Modern React uygulamalarında iki temel savunma katmanı öne çıkar:

1. Ham HTML enjeksiyonu yerine Markdown metnini yapılandırılmış veri bloklarına ayırıp doğrudan React bileşenleri ile render etmek.
2. Bağlantılarda yalnızca \`https://\`, \`http://\` veya dahili \`/\` yollarına izin vererek \`javascript:\` protokolünü kesin olarak reddetmek.

### Protokol Doğrulama Örneği

\`\`\`ts
export function isSafeHref(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  );
}
\`\`\`

> Güvenlik bir kez kurulup unutulan bir adım değildir; her Pull Request incelemesinde veri akışı ve çıktı kodlaması yeniden doğrulanmalıdır.`,
  },
  {
    id: "post-3",
    slug: "nestjs-ve-prisma-ile-contract-first-api-tasarimi",
    title: "NestJS ve Prisma ile Contract-First Ortak API Tasarımı",
    excerpt:
      "Web ve mobil ekiplerin birbirini beklemeden paralel çalışabilmesi için OpenAPI/Swagger sözleşmeleri, DTO doğrulama ve standart yanıt zarfları.",
    coverImageUrl: null,
    contentType: "TECHNICAL_ARTICLE",
    status: "PUBLISHED",
    readingTimeMinutes: 8,
    publishedAt: "2026-12-06T13:00:00+03:00",
    updatedAt: "2026-12-06T13:00:00+03:00",
    author: {
      id: "author-medine",
      fullName: "Medine Akıncı",
      avatarUrl: null,
      department: "Yazılım Geliştirme Komitesi · Backend",
    },
    category: {
      id: "cat-software",
      name: "Yazılım Geliştirme",
      slug: "yazilim-gelistirme",
    },
    tags: [
      { id: "tag-nestjs", name: "NestJS", slug: "nestjs" },
      { id: "tag-prisma", name: "Prisma", slug: "prisma" },
      { id: "tag-typescript", name: "TypeScript", slug: "typescript" },
    ],
    contentMd: `## Sözleşme Öncelikli Geliştirme Nedir?

**Contract-First** yaklaşımında kod yazmaya başlamadan önce uç noktalar, sorgu parametreleri ve JSON yanıt şemaları netleştirilir. Böylece Web ve Mobil geliştiriciler aynı veri modeline karşı paralel ilerleyebilir.

## Standart Yanıt Zarfı ve Sayfalama

Tüm liste uç noktalarının ortak bir \`data\` ve \`meta\` zarfı dönmesi istemci tarafında tek tip hata ve sayfalama yönetimi sağlar:

\`\`\`json
{
  "success": true,
  "data": [],
  "meta": { "page": 1, "limit": 10, "total": 24, "totalPages": 3 }
}
\`\`\`

### Sunucu Taraflı Doğrulama (ValidationPipe)

NestJS tarafında \`whitelist: true\` ayarıyla aktif edilen \`ValidationPipe\`, DTO tanımında olmayan beklenmedik alanları otomatik olarak temizler ve SQL/NoSQL enjeksiyon yüzeyini daraltır.`,
  },
  {
    id: "post-4",
    slug: "universite-projelerinde-tasarim-sistemi-ve-erisilebilirlik",
    title: "Öğrenci Projelerinde Tasarım Sistemi ve WCAG Erişilebilirlik",
    excerpt:
      "Renk kontrastı, klavye odak yönetimi, prefers-reduced-motion desteği ve Figma'dan koda tutarlı bileşen dili oluşturma.",
    coverImageUrl: null,
    contentType: "BLOG",
    status: "PUBLISHED",
    readingTimeMinutes: 5,
    publishedAt: "2026-12-03T11:20:00+03:00",
    updatedAt: "2026-12-03T11:20:00+03:00",
    author: {
      id: "author-zeynep",
      fullName: "Zeynep Gülsoy",
      avatarUrl: null,
      department: "Tasarım ve UI/UX Komitesi",
    },
    category: {
      id: "cat-design",
      name: "Tasarım & UI/UX",
      slug: "tasarim-ux",
    },
    tags: [
      { id: "tag-uiux", name: "UI/UX", slug: "ui-ux" },
      { id: "tag-nextjs", name: "Next.js", slug: "nextjs" },
    ],
    contentMd: `## Tutarlılık Neden Hız Kazandırır?

Ortak renk değişkenleri, kart yapıları ve tipografi ölçeği tanımlandığında her yeni sayfa sıfırdan tasarlanmaz. Ekip üyeleri aynı görsel blokları birleştirerek yüksek kaliteli arayüzler çıkarır.

## Temel Erişilebilirlik Kontrol Listesi

- Metin ve arka plan arasında en az **4.5:1** kontrast oranı sağlayın.
- Tüm etkileşimli bağlantılar ve butonlarda görünür \`:focus-visible\` halkası kullanın.
- Hareket hassasiyeti olan kullanıcılar için \`prefers-reduced-motion\` kuralını mutlaka destekleyin.
- Semantik başlık sırasını (\`h1 -> h2 -> h3\`) atlamadan kurun.

> Erişilebilir tasarım yalnızca belirli bir grup için değil, her ekran boyutunda ve her koşulda tüm kullanıcılar için daha iyi bir deneyim sunar.`,
  },
  {
    id: "post-5",
    slug: "python-ile-veri-temizleme-ve-ilk-makine-ogrenmesi-modeli",
    title: "Python ile Veri Temizleme ve İlk Makine Öğrenmesi Modeli",
    excerpt:
      "Eksik verileri analiz etmek, özellik mühendisliği adımlarını planlamak ve ilk sınıflandırma modelini ölçülebilir metriklerle değerlendirmek.",
    coverImageUrl: null,
    contentType: "TECHNICAL_ARTICLE",
    status: "PUBLISHED",
    readingTimeMinutes: 9,
    publishedAt: "2026-11-28T16:45:00+03:00",
    updatedAt: "2026-11-28T16:45:00+03:00",
    author: {
      id: "author-serhat",
      fullName: "Serhat Pulat",
      avatarUrl: null,
      department: "Veritabanı & Veri Bilimi",
    },
    category: {
      id: "cat-ai",
      name: "Yapay Zekâ & Veri",
      slug: "yapay-zeka",
    },
    tags: [
      { id: "tag-python", name: "Python", slug: "python" },
      { id: "tag-prisma", name: "Prisma", slug: "prisma" },
    ],
    contentMd: `## Modelden Önce Veri Kalitesi Gelir

Gerçek dünya veri kümeleri neredeyse hiçbir zaman temiz değildir. Eksik değerler, aykırı ölçümler ve tutarsız birim formatları model başarımını doğrudan düşürür.

## Adım Adım Hazırlık Akışı

1. Keşifsel veri analizi (EDA) ile dağılımları ve boş oranlarını inceleyin.
2. Eğitim ve test ayrımını (*train/test split*) veri sızıntısını önlemek için en başta yapın.
3. Basit bir referans model (*baseline*) kurup F1 skoru veya RMSE ile ölçün.

\`\`\`python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    features, target, test_size=0.2, random_state=42
)
\`\`\`

### Sonraki Adım

Modelinizi yalnızca doğruluk (*accuracy*) metriğine göre değil, dengesiz sınıflarda kesinlik ve duyarlılık dengesine göre değerlendirin.`,
  },
  {
    id: "post-6",
    slug: "ekip-projelerinde-git-branch-ve-pull-request-akisi",
    title: "Ekip Projelerinde Git Branch ve Pull Request İş Akışı",
    excerpt:
      "Korumalı main dalı, küçük ve anlamlı commit geçmişi, CODEOWNERS incelemeleri ve çakışmasız takım geliştirme kültürü.",
    coverImageUrl: null,
    contentType: "BLOG",
    status: "PUBLISHED",
    readingTimeMinutes: 4,
    publishedAt: "2026-11-22T14:00:00+03:00",
    updatedAt: "2026-11-22T14:00:00+03:00",
    author: {
      id: "author-bulut",
      fullName: "Bulut Sarıtaş",
      avatarUrl: null,
      department: "DevOps & Altyapı Komitesi",
    },
    category: {
      id: "cat-software",
      name: "Yazılım Geliştirme",
      slug: "yazilim-gelistirme",
    },
    tags: [
      { id: "tag-git", name: "Git", slug: "git" },
      { id: "tag-nextjs", name: "Next.js", slug: "nextjs" },
    ],
    contentMd: `## Neden Doğrudan main Dalına Push Yapılmaz?

Korumalı \`main\` dalı üretim kodunun her zaman derlenebilir ve test edilmiş kalmasını güvence altına alır. Her özellik kendi \`feat/<gorev-adi>\` dalında geliştirilir ve inceleme sonrası birleştirilir.

## Temiz Bir Pull Request İçin 4 Kural

- Her PR tek bir göreve odaklanmalı ve açıklamasında \`Closes #<issue_no>\` referansını taşımalıdır.
- Gönderimden önce \`lint\`, \`typecheck\` ve \`build\` kontrolleri lokalde geçilmelidir.
- \`.env\` gibi hassas yapılandırma dosyaları kesinlikle depoya eklenmemelidir.
- Kod inceleme yorumları aynı branch üzerinde yeni commit'lerle yanıtlanmalıdır.`,
  },
];
