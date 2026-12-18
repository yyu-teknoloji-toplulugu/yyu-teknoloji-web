import type {
  AdminBlogPostDetail,
  BlogCategoryOption,
} from "@/types/blog-admin";

export const mockBlogCategories: BlogCategoryOption[] = [
  { id: "cat-web", name: "Web Geliştirme", slug: "web-gelistirme" },
  { id: "cat-ts", name: "TypeScript", slug: "typescript" },
  { id: "cat-oss", name: "Açık Kaynak", slug: "acik-kaynak" },
  { id: "cat-ai", name: "Yapay Zekâ", slug: "yapay-zeka" },
];

export const mockAdminBlogDetails: AdminBlogPostDetail[] = [
  {
    id: "post-1",
    title: "Next.js 15 App Router ile SEO Dostu Mimari",
    slug: "nextjs-15-app-router-seo-mimarisi",
    status: "IN_REVIEW",
    readingTimeMinutes: 6,
    publishedAt: null,
    updatedAt: "2026-12-14T16:30:00+03:00",
    author: { id: "demo-editor", fullName: "Teknik Editör (Demo)" },
    category: { id: "cat-web", name: "Web Geliştirme" },
    coverImageUrl: null,
    excerpt:
      "Modern web uygulamalarında sunucu bileşenleri, dinamik metadata ve yapısal veri yönetimi ile arama motoru görünürlüğünü artırma rehberi.",
    contentMd: `# Next.js 15 App Router ile SEO Dostu Mimari

Van YYÜ Teknoloji Topluluğu projelerinde **Sunucu Bileşenleri (Server Components)** varsayılan olarak gelir ve ilk yükleme performansını iyileştirir.

## Neden Dinamik Metadata?

Her etkinlik ve teknik yazı sayfası için \`generateMetadata\` kullanarak özgün başlık ve açıklamalar üretebilirsiniz:

\`\`\`typescript
export async function generateMetadata({ params }: Props) {
  return {
    title: "Özgün Sayfa Başlığı",
    description: "Türkçe karakter destekli açıklama metni.",
  };
}
\`\`\`

> İyi kurgulanmış bir bilgi mimarisi hem kullanıcı deneyimini hem de erişilebilirliği güçlendirir.

- Öğrenme odaklı içerik üretin
- Türkçe tipografi ve başlık hiyerarşisini koruyun
- Gereksiz istemci paketlerinden kaçının`,
  },
  {
    id: "post-2",
    title: "TypeScript Strict Mode ile Güvenli Form Doğrulama",
    slug: "typescript-strict-mode-form-dogrulama",
    status: "DRAFT",
    readingTimeMinutes: 4,
    publishedAt: null,
    updatedAt: "2026-12-13T11:20:00+03:00",
    author: { id: "demo-editor", fullName: "Teknik Editör (Demo)" },
    category: { id: "cat-ts", name: "TypeScript" },
    coverImageUrl: null,
    excerpt:
      "Tip güvenliği yüksek form doğrulama katmanları kurarak çalışma zamanı hatalarını derleme aşamasında yakalama yöntemleri.",
    contentMd: `# TypeScript Strict Mode ile Güvenli Form Doğrulama

\`strict: true\` ayarı, özellikle ekip projelerinde beklenmeyen \`undefined\` hatalarını önler.

## Temel Kurallar

1. \`any\` kullanımından kaçının
2. API sözleşmelerini ayrı tip dosyalarında tanımlayın
3. Kullanıcı girdilerini kaydetmeden önce doğrulayın`,
  },
  {
    id: "post-3",
    title: "Açık Kaynak Topluluklarında Pull Request Kültürü",
    slug: "acik-kaynak-pull-request-kulturu",
    status: "PUBLISHED",
    readingTimeMinutes: 5,
    publishedAt: "2026-12-10T09:00:00+03:00",
    updatedAt: "2026-12-10T09:00:00+03:00",
    author: { id: "demo-board", fullName: "Yönetim Kurulu Üyesi (Demo)" },
    category: { id: "cat-oss", name: "Açık Kaynak" },
    coverImageUrl: null,
    excerpt:
      "Üniversite yazılım kulüplerinde kod inceleme süreçlerini verimli, öğretici ve sürdürülebilir hale getiren pratik ilkeler.",
    contentMd: `# Açık Kaynak Topluluklarında Pull Request Kültürü

Sağlıklı bir **Pull Request (PR)** süreci, kod kalitesini yükseltirken ekip içi öğrenmeyi hızlandırır.

\`\`\`bash
git checkout -b feat/yeni-ozellik
npm run typecheck
\`\`\`

Küçük, odaklı ve anlaşılır değişiklikler her zaman daha hızlı incelenir.`,
  },
];
