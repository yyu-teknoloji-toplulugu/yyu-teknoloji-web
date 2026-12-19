import { randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ApplicationStatus,
  ApplicationType,
  BlogPostStatus,
  ContentType,
  DevicePlatform,
  EventStatus,
  MembershipStatus,
  NotificationCampaignStatus,
  NotificationType,
  PrismaClient,
  ProjectStatus,
  RegistrationStatus,
  Role,
} from "@prisma/client";
import * as bcrypt from "bcryptjs";

function loadEnvFileIfPresent(): void {
  const candidates = [
    resolve(process.cwd(), ".env"),
    resolve(process.cwd(), "../../.env"),
  ];

  for (const envPath of candidates) {
    if (!existsSync(envPath)) {
      continue;
    }

    const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) {
        continue;
      }

      const separatorIndex = line.indexOf("=");
      if (separatorIndex <= 0) {
        continue;
      }

      const key = line.slice(0, separatorIndex).trim();
      let value = line.slice(separatorIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
    break;
  }
}

function generateQrToken(): string {
  return randomBytes(24).toString("hex");
}

async function main(): Promise<void> {
  loadEnvFileIfPresent();

  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_PRODUCTION_SEED !== "true"
  ) {
    throw new Error(
      "Seed betiği üretim (production) ortamında güvenlik nedeniyle durduruldu.",
    );
  }

  const seedPassword = process.env.SEED_DEFAULT_PASSWORD;
  if (!seedPassword || seedPassword.length < 12) {
    throw new Error(
      "SEED_DEFAULT_PASSWORD ortam değişkeni .env dosyasında en az 12 karakter olarak tanımlanmalıdır.",
    );
  }

  const prisma = new PrismaClient();

  try {
    const passwordHash = await bcrypt.hash(seedPassword, 10);

    const now = new Date();

    // 1. Kullanıcılar (5 RBAC rolü)
    const superAdmin = await prisma.user.upsert({
      where: { email: "admin@yyuteknoloji.org" },
      update: {
        fullName: "Barış Someroğlu",
        role: Role.SUPER_ADMIN,
        department: "Bilgisayar Mühendisliği",
        isActive: true,
      },
      create: {
        email: "admin@yyuteknoloji.org",
        passwordHash,
        fullName: "Barış Someroğlu",
        department: "Bilgisayar Mühendisliği",
        role: Role.SUPER_ADMIN,
        kvkkConsentAt: now,
      },
    });

    const boardUser = await prisma.user.upsert({
      where: { email: "yonetim@yyuteknoloji.org" },
      update: {
        fullName: "Zeynep Gülsoy",
        role: Role.BOARD_MEMBER,
        department: "Bilgisayar Mühendisliği",
        isActive: true,
      },
      create: {
        email: "yonetim@yyuteknoloji.org",
        passwordHash,
        fullName: "Zeynep Gülsoy",
        department: "Bilgisayar Mühendisliği",
        role: Role.BOARD_MEMBER,
      },
    });

    const committeeLead = await prisma.user.upsert({
      where: { email: "komite@yyuteknoloji.org" },
      update: {
        fullName: "Serhat Pulat",
        role: Role.COMMITTEE_LEAD,
        department: "Bilgisayar Mühendisliği",
        isActive: true,
      },
      create: {
        email: "komite@yyuteknoloji.org",
        passwordHash,
        fullName: "Serhat Pulat",
        department: "Bilgisayar Mühendisliği",
        role: Role.COMMITTEE_LEAD,
      },
    });

    const editorUser = await prisma.user.upsert({
      where: { email: "editor@yyuteknoloji.org" },
      update: {
        fullName: "Medine Akıncı",
        role: Role.EDITOR,
        department: "Bilgisayar Mühendisliği",
        isActive: true,
      },
      create: {
        email: "editor@yyuteknoloji.org",
        passwordHash,
        fullName: "Medine Akıncı",
        department: "Bilgisayar Mühendisliği",
        role: Role.EDITOR,
      },
    });

    const memberUser = await prisma.user.upsert({
      where: { email: "uye@yyuteknoloji.org" },
      update: {
        fullName: "Baran Öztunç",
        role: Role.MEMBER,
        department: "Bilgisayar Mühendisliği",
        isActive: true,
      },
      create: {
        email: "uye@yyuteknoloji.org",
        passwordHash,
        fullName: "Baran Öztunç",
        department: "Bilgisayar Mühendisliği",
        role: Role.MEMBER,
      },
    });

    for (const seeded of [
      superAdmin,
      boardUser,
      committeeLead,
      editorUser,
      memberUser,
    ]) {
      await prisma.membership.upsert({
        where: { email: seeded.email },
        update: {
          userId: seeded.id,
          fullName: seeded.fullName,
          department: seeded.department,
          status: MembershipStatus.ACTIVE,
        },
        create: {
          userId: seeded.id,
          email: seeded.email,
          fullName: seeded.fullName,
          department: seeded.department,
          status: MembershipStatus.ACTIVE,
          approvedAt: now,
          activatedAt: now,
        },
      });
    }

    // 2. Komiteler
    const softwareCommittee = await prisma.committee.upsert({
      where: { slug: "yazilim-gelistirme" },
      update: {
        name: "Yazılım Geliştirme Komitesi",
        description:
          "Topluluğun web, mobil, yapay zeka ve açık kaynak yazılım projelerini geliştiren teknik komite.",
        iconName: "code",
        leadId: superAdmin.id,
        isActive: true,
      },
      create: {
        name: "Yazılım Geliştirme Komitesi",
        slug: "yazilim-gelistirme",
        description:
          "Topluluğun web, mobil, yapay zeka ve açık kaynak yazılım projelerini geliştiren teknik komite.",
        iconName: "code",
        leadId: superAdmin.id,
      },
    });

    const orgCommittee = await prisma.committee.upsert({
      where: { slug: "organizasyon" },
      update: {
        name: "Organizasyon Komitesi",
        description:
          "Hackathon, ideathon, teknik zirve ve kampüs içi atölyelerin planlama ve saha operasyonlarını yürütür.",
        iconName: "calendar",
        leadId: boardUser.id,
        isActive: true,
      },
      create: {
        name: "Organizasyon Komitesi",
        slug: "organizasyon",
        description:
          "Hackathon, ideathon, teknik zirve ve kampüs içi atölyelerin planlama ve saha operasyonlarını yürütür.",
        iconName: "calendar",
        leadId: boardUser.id,
      },
    });

    const educationCommittee = await prisma.committee.upsert({
      where: { slug: "egitim-ve-arastirma" },
      update: {
        name: "Eğitim ve Araştırma Komitesi",
        description:
          "Teknik eğitim serileri, çalışma grupları ve topluluk blog içeriklerinin hazırlanmasını koordine eder.",
        iconName: "book-open",
        leadId: committeeLead.id,
        isActive: true,
      },
      create: {
        name: "Eğitim ve Araştırma Komitesi",
        slug: "egitim-ve-arastirma",
        description:
          "Teknik eğitim serileri, çalışma grupları ve topluluk blog içeriklerinin hazırlanmasını koordine eder.",
        iconName: "book-open",
        leadId: committeeLead.id,
      },
    });

    // 3. Komite Üyelikleri
    const committeeMemberships = [
      {
        committeeId: softwareCommittee.id,
        userId: superAdmin.id,
        roleTitle: "Komite Lideri",
      },
      {
        committeeId: softwareCommittee.id,
        userId: committeeLead.id,
        roleTitle: "Veritabanı Mimarı",
      },
      {
        committeeId: softwareCommittee.id,
        userId: editorUser.id,
        roleTitle: "Backend Geliştirici",
      },
      {
        committeeId: softwareCommittee.id,
        userId: memberUser.id,
        roleTitle: "Frontend Geliştirici",
      },
      {
        committeeId: orgCommittee.id,
        userId: boardUser.id,
        roleTitle: "UI/UX ve Organizasyon Sorumlusu",
      },
    ];

    for (const membership of committeeMemberships) {
      await prisma.committeeMember.upsert({
        where: {
          committeeId_userId: {
            committeeId: membership.committeeId,
            userId: membership.userId,
          },
        },
        update: {
          roleTitle: membership.roleTitle,
          isActive: true,
        },
        create: membership,
      });
    }

    // 4. Yönetim Kurulu (2026-2027 Dönemi)
    const existingBoardCount = await prisma.boardMember.count({
      where: { term: "2026-2027" },
    });

    if (existingBoardCount === 0) {
      await prisma.boardMember.createMany({
        data: [
          {
            userId: superAdmin.id,
            fullName: "Barış Someroğlu",
            title: "Topluluk Başkanı",
            department: "Bilgisayar Mühendisliği",
            bio: "Van YYÜ Teknoloji Topluluğu Başkanı ve Yazılım Geliştirme Komitesi Lideri.",
            term: "2026-2027",
            githubUrl: "https://github.com/barissomeroglu10",
            sortOrder: 1,
          },
          {
            userId: boardUser.id,
            fullName: "Zeynep Gülsoy",
            title: "Yönetim Kurulu Üyesi — Tasarım & Deneyim",
            department: "Bilgisayar Mühendisliği",
            bio: "Topluluk ürünlerinin tasarım sistemi ve kullanıcı deneyimi süreçlerini yönetir.",
            term: "2026-2027",
            githubUrl: "https://github.com/gulsoyzeynep13-wq",
            sortOrder: 2,
          },
          {
            userId: committeeLead.id,
            fullName: "Serhat Pulat",
            title: "Yönetim Kurulu Üyesi — Veri & Altyapı",
            department: "Bilgisayar Mühendisliği",
            bio: "Topluluğun ortak veritabanı mimarisi ve veri güvenliği süreçlerinden sorumludur.",
            term: "2026-2027",
            githubUrl: "https://github.com/srhatplt0",
            sortOrder: 3,
          },
        ],
      });
    }

    // 5. Etkinlikler
    const upcomingStart = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const upcomingEnd = new Date(upcomingStart.getTime() + 8 * 60 * 60 * 1000);
    const pastStart = new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000);
    const pastEnd = new Date(pastStart.getTime() + 3 * 60 * 60 * 1000);

    const hackathonEvent = await prisma.event.upsert({
      where: { slug: "van-yyu-hackathon-2026" },
      update: {
        title: "Van YYÜ Teknoloji Hackathon 2026",
        status: EventStatus.UPCOMING,
      },
      create: {
        title: "Van YYÜ Teknoloji Hackathon 2026",
        slug: "van-yyu-hackathon-2026",
        summary:
          "36 saatlik yazılım, yapay zeka ve akıllı kampüs çözümleri maratonu.",
        description:
          "Van Yüzüncü Yıl Üniversitesi öğrencileri ve teknoloji meraklılarının takımlar halinde gerçek dünya problemlerine ürün geliştirdiği yıllık hackathon etkinliğimiz.",
        location: "YYÜ Mühendislik Fakültesi Konferans Salonu",
        startsAt: upcomingStart,
        endsAt: upcomingEnd,
        capacity: 120,
        status: EventStatus.UPCOMING,
        committeeId: softwareCommittee.id,
        createdById: superAdmin.id,
      },
    });

    const workshopEvent = await prisma.event.upsert({
      where: { slug: "git-github-ve-docker-atolyesi" },
      update: {
        title: "Git, GitHub ve Docker Temelleri Atölyesi",
        status: EventStatus.COMPLETED,
      },
      create: {
        title: "Git, GitHub ve Docker Temelleri Atölyesi",
        slug: "git-github-ve-docker-atolyesi",
        summary:
          "Takım içi sürüm kontrolü, Pull Request akışı ve konteyner tabanlı geliştirme eğitimi.",
        description:
          "Yazılım Geliştirme ve Eğitim komiteleri ortaklığında düzenlenen uygulamalı Git, GitHub ve Docker başlangıç atölyesi.",
        location: "YYÜ Mühendislik Fakültesi Lab-2",
        startsAt: pastStart,
        endsAt: pastEnd,
        capacity: 60,
        status: EventStatus.COMPLETED,
        committeeId: educationCommittee.id,
        createdById: committeeLead.id,
      },
    });

    // 6. Örnek Etkinlik Kayıtları ve QR Biletler
    await prisma.eventRegistration.upsert({
      where: {
        eventId_userId: {
          eventId: hackathonEvent.id,
          userId: memberUser.id,
        },
      },
      update: {},
      create: {
        eventId: hackathonEvent.id,
        userId: memberUser.id,
        qrToken: generateQrToken(),
        status: RegistrationStatus.REGISTERED,
      },
    });

    await prisma.eventRegistration.upsert({
      where: {
        eventId_userId: {
          eventId: workshopEvent.id,
          userId: memberUser.id,
        },
      },
      update: {},
      create: {
        eventId: workshopEvent.id,
        userId: memberUser.id,
        qrToken: generateQrToken(),
        status: RegistrationStatus.ATTENDED,
        checkedInAt: pastStart,
        checkedInById: committeeLead.id,
      },
    });

    // 7. Duyurular
    await prisma.announcement.upsert({
      where: { slug: "yeni-donem-komite-basvurulari-basladi" },
      update: {
        isPinned: true,
      },
      create: {
        title: "2026-2027 Dönemi Komite Başvuruları Başladı",
        slug: "yeni-donem-komite-basvurulari-basladi",
        content:
          "Yazılım Geliştirme, Organizasyon ve Eğitim komitelerimizde yer almak isteyen tüm Van YYÜ öğrencileri /basvuru sayfasından başvurabilir.",
        isPinned: true,
        authorId: superAdmin.id,
      },
    });

    // 8. Sponsorlar
    const existingSponsors = await prisma.sponsor.count();
    if (existingSponsors === 0) {
      await prisma.sponsor.createMany({
        data: [
          {
            name: "Van Teknokent",
            logoUrl: "/images/sponsors/van-teknokent.svg",
            websiteUrl: "https://vanteknokent.com",
            tier: "STRATEGIC",
            sortOrder: 1,
          },
          {
            name: "YYÜ Bilgisayar Mühendisliği",
            logoUrl: "/images/sponsors/yyu-ceng.svg",
            websiteUrl: "https://www.yyu.edu.tr",
            tier: "ACADEMIC",
            sortOrder: 2,
          },
        ],
      });
    }

    // 9. Blog Kategorileri, Etiketler ve Örnek Yazılar
    const dbCategory = await prisma.blogCategory.upsert({
      where: { slug: "veritabani-ve-backend" },
      update: {},
      create: {
        name: "Veritabanı & Backend",
        slug: "veritabani-ve-backend",
        description:
          "PostgreSQL, Prisma ORM, NestJS ve sistem mimarisi üzerine teknik rehberler.",
      },
    });

    const prismaTag = await prisma.blogTag.upsert({
      where: { slug: "prisma" },
      update: {},
      create: { name: "Prisma", slug: "prisma" },
    });

    const postgresTag = await prisma.blogTag.upsert({
      where: { slug: "postgresql" },
      update: {},
      create: { name: "PostgreSQL", slug: "postgresql" },
    });

    const publishedPost = await prisma.blogPost.upsert({
      where: { slug: "postgresql-ve-prisma-ile-olceklenebilir-sema-tasarimi" },
      update: {
        contentType: ContentType.TECHNICAL_ARTICLE,
      },
      create: {
        title: "PostgreSQL ve Prisma ile Ölçeklenebilir Şema Tasarımı",
        slug: "postgresql-ve-prisma-ile-olceklenebilir-sema-tasarimi",
        excerpt:
          "Web ve mobil uygulamaların ortak kullanacağı ilişkisel veritabanı şemasını UUID, snake_case ve indeks stratejileriyle nasıl tasarladık?",
        contentMd:
          "# PostgreSQL ve Prisma ile Şema Tasarımı\n\nVan YYÜ Teknoloji Topluluğu platformunda tüm tablolar `snake_case` ve UUID birincil anahtar standardıyla tasarlanmıştır.",
        contentType: ContentType.TECHNICAL_ARTICLE,
        status: BlogPostStatus.PUBLISHED,
        readingTimeMinutes: 4,
        authorId: committeeLead.id,
        categoryId: dbCategory.id,
        publishedAt: now,
      },
    });

    await prisma.blogPostTag.createMany({
      data: [
        { postId: publishedPost.id, tagId: prismaTag.id },
        { postId: publishedPost.id, tagId: postgresTag.id },
      ],
      skipDuplicates: true,
    });

    await prisma.blogPost.upsert({
      where: { slug: "nestjs-rbac-ve-jwt-guvenlik-mimarisi" },
      update: {
        contentType: ContentType.BLOG,
      },
      create: {
        title: "NestJS ile RBAC ve JWT Güvenlik Mimarisi",
        slug: "nestjs-rbac-ve-jwt-guvenlik-mimarisi",
        excerpt:
          "Topluluk yönetim paneli ve mobil API için rol bazlı erişim kontrolünün kurulumu.",
        contentMd:
          "# NestJS RBAC Mimarisi\n\nBu yazı editör incelemesi (IN_REVIEW) aşamasındaki örnek bir taslaktır.",
        contentType: ContentType.BLOG,
        status: BlogPostStatus.IN_REVIEW,
        readingTimeMinutes: 5,
        authorId: editorUser.id,
        categoryId: dbCategory.id,
      },
    });

    const newsPost = await prisma.blogPost.upsert({
      where: { slug: "yyu-teknoloji-mobil-uygulamasi-gelistirme-sureci-basladi" },
      update: {
        contentType: ContentType.NEWS,
        status: BlogPostStatus.PUBLISHED,
      },
      create: {
        title: "YYÜ Teknoloji Mobil Uygulaması Geliştirme Süreci Başladı",
        slug: "yyu-teknoloji-mobil-uygulamasi-gelistirme-sureci-basladi",
        excerpt:
          "Etkinlik QR bileti, teknik makaleler ve anlık bildirimleri tek çatı altında toplayacak Flutter mobil uygulamamızın ilk sprint'i başladı.",
        contentMd:
          "# YYÜ Teknoloji Mobil Uygulaması\n\nYazılım Geliştirme Komitesi tarafından geliştirilen mobil uygulama, web sitemizle ortak veritabanı ve tek merkezi yönetim paneli üzerinden çalışacak.",
        contentType: ContentType.NEWS,
        status: BlogPostStatus.PUBLISHED,
        readingTimeMinutes: 2,
        authorId: superAdmin.id,
        categoryId: dbCategory.id,
        publishedAt: now,
      },
    });

    // 10. Örnek Başvuru
    const existingApplications = await prisma.application.count({
      where: { email: "ornek.aday@yyu.edu.tr" },
    });

    if (existingApplications === 0) {
      await prisma.application.create({
        data: {
          type: ApplicationType.COMMITTEE,
          fullName: "Örnek Aday Öğrenci",
          email: "ornek.aday@yyu.edu.tr",
          department: "Bilgisayar Mühendisliği",
          grade: "1. Sınıf",
          motivation:
            "Açık kaynak projelerde veritabanı ve backend geliştirmeyi öğrenmek istiyorum.",
          committeeId: softwareCommittee.id,
          status: ApplicationStatus.PENDING,
          kvkkConsentAt: now,
        },
      });
    }

    // 11. Örnek Medya Metadata Kayıtları (media_assets)
    const ensureMediaAsset = async (data: {
      url: string;
      mimeType: string;
      sizeBytes: number;
      uploadedById: string;
      altText: string;
    }) => {
      const existing = await prisma.mediaAsset.findFirst({
        where: { url: data.url },
      });
      if (existing) {
        return existing;
      }
      return prisma.mediaAsset.create({ data });
    };

    const hackathonCoverMedia = await ensureMediaAsset({
      url: "/images/events/van-yyu-hackathon-2026-cover.webp",
      mimeType: "image/webp",
      sizeBytes: 184320,
      uploadedById: boardUser.id,
      altText: "Van YYÜ Teknoloji Hackathon 2026 kapak görseli",
    });

    await ensureMediaAsset({
      url: "/images/blog/postgresql-prisma-schema-cover.webp",
      mimeType: "image/webp",
      sizeBytes: 142500,
      uploadedById: committeeLead.id,
      altText: "PostgreSQL ve Prisma veritabanı mimarisi diyagram kapağı",
    });

    const workshopGalleryMedia1 = await ensureMediaAsset({
      url: "/images/gallery/git-docker-atolyesi-01.webp",
      mimeType: "image/webp",
      sizeBytes: 215040,
      uploadedById: boardUser.id,
      altText: "Git, GitHub ve Docker atölyesi uygulamalı laboratuvar oturumu",
    });

    const workshopGalleryMedia2 = await ensureMediaAsset({
      url: "/images/gallery/git-docker-atolyesi-02.webp",
      mimeType: "image/webp",
      sizeBytes: 198400,
      uploadedById: committeeLead.id,
      altText: "Atölye sonrası topluluk ekip fotoğrafı",
    });

    // 11.1. Topluluk Projeleri (projects) ve Etkinlik Galerisi (event_gallery_items)
    await prisma.project.upsert({
      where: { slug: "yyu-teknoloji-web-platformu" },
      update: {
        status: ProjectStatus.IN_PROGRESS,
        committeeId: softwareCommittee.id,
      },
      create: {
        title: "YYÜ Teknoloji Topluluğu Web & Yönetim Platformu",
        slug: "yyu-teknoloji-web-platformu",
        summary:
          "Next.js, NestJS ve PostgreSQL ile geliştirilen kurumsal web sitesi, teknik blog ve QR yoklama yönetim paneli.",
        description:
          "Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu'nun etkinlik, duyuru, teknik makale, üyelik başvurusu ve kapı QR check-in süreçlerini tek merkezden yöneten açık kaynak platform.",
        githubUrl: "https://github.com/yyu-teknoloji-toplulugu/yyu-teknoloji-web",
        liveUrl: "https://yyuteknoloji.org",
        coverImageUrl: hackathonCoverMedia.url,
        status: ProjectStatus.IN_PROGRESS,
        committeeId: softwareCommittee.id,
      },
    });

    await prisma.project.upsert({
      where: { slug: "yyu-teknoloji-mobil-uygulamasi" },
      update: {
        status: ProjectStatus.IN_PROGRESS,
        committeeId: softwareCommittee.id,
      },
      create: {
        title: "YYÜ Teknoloji Mobil Uygulaması (Flutter)",
        slug: "yyu-teknoloji-mobil-uygulamasi",
        summary:
          "Üyelerin etkinlik QR biletlerini, bildirimleri ve teknik makaleleri takip edebildiği iOS & Android uygulaması.",
        description:
          "Ortak NestJS API ile entegre çalışan, FCM anlık bildirimleri, dijital üye QR kimlik kartı ve etkinlik katılım takibi sunan çapraz platform Flutter uygulaması.",
        githubUrl: "https://github.com/yyu-teknoloji-toplulugu/yyu-teknoloji-mobil",
        coverImageUrl: "/images/blog/postgresql-prisma-schema-cover.webp",
        status: ProjectStatus.IN_PROGRESS,
        committeeId: softwareCommittee.id,
      },
    });

    await prisma.eventGalleryItem.upsert({
      where: {
        eventId_mediaAssetId: {
          eventId: workshopEvent.id,
          mediaAssetId: workshopGalleryMedia1.id,
        },
      },
      update: {
        caption: "Lab-2'de uygulamalı Git branch & Pull Request pratiği",
        sortOrder: 1,
      },
      create: {
        eventId: workshopEvent.id,
        mediaAssetId: workshopGalleryMedia1.id,
        caption: "Lab-2'de uygulamalı Git branch & Pull Request pratiği",
        sortOrder: 1,
      },
    });

    await prisma.eventGalleryItem.upsert({
      where: {
        eventId_mediaAssetId: {
          eventId: workshopEvent.id,
          mediaAssetId: workshopGalleryMedia2.id,
        },
      },
      update: {
        caption: "Atölye kapanışı ve katılımcı hatıra fotoğrafı",
        sortOrder: 2,
      },
      create: {
        eventId: workshopEvent.id,
        mediaAssetId: workshopGalleryMedia2.id,
        caption: "Atölye kapanışı ve katılımcı hatıra fotoğrafı",
        sortOrder: 2,
      },
    });

    // 12. Mobil Bildirim Altyapısı (device_tokens, notification_campaigns, notifications)
    await prisma.deviceToken.upsert({
      where: { token: "dev-seed-android-member-token-001" },
      update: {
        userId: memberUser.id,
        platform: DevicePlatform.ANDROID,
        isActive: true,
        lastUsedAt: now,
      },
      create: {
        userId: memberUser.id,
        token: "dev-seed-android-member-token-001",
        platform: DevicePlatform.ANDROID,
        isActive: true,
        lastUsedAt: now,
      },
    });

    const existingCampaign = await prisma.notificationCampaign.findFirst({
      where: {
        type: NotificationType.EVENT,
        targetId: hackathonEvent.id,
      },
    });

    const hackathonCampaign =
      existingCampaign ??
      (await prisma.notificationCampaign.create({
        data: {
          title: "Van YYÜ Hackathon 2026 Kayıtları Açıldı!",
          body: "36 saatlik yazılım ve yapay zeka maratonuna tek tıkla kayıt olup QR biletini oluşturabilirsin.",
          type: NotificationType.EVENT,
          targetId: hackathonEvent.id,
          status: NotificationCampaignStatus.SENT,
          sentCount: 1,
          failedCount: 0,
          sentAt: now,
          createdById: superAdmin.id,
        },
      }));

    const existingMemberNotifications = await prisma.notification.count({
      where: { userId: memberUser.id },
    });

    if (existingMemberNotifications === 0) {
      await prisma.notification.createMany({
        data: [
          {
            userId: memberUser.id,
            campaignId: hackathonCampaign.id,
            title: hackathonCampaign.title,
            body: hackathonCampaign.body,
            type: NotificationType.EVENT,
            targetId: hackathonEvent.id,
            isRead: false,
          },
          {
            userId: memberUser.id,
            title: "Yeni Topluluk Haberi Yayınlandı",
            body: newsPost.title,
            type: NotificationType.NEWS,
            targetId: newsPost.id,
            isRead: true,
            readAt: now,
          },
        ],
      });
    }

    // 13. Denetim Kaydı (AuditLog)
    const existingSeedAudit = await prisma.auditLog.count({
      where: { action: "DATABASE_SEED_INITIALIZED" },
    });

    if (existingSeedAudit === 0) {
      await prisma.auditLog.create({
        data: {
          actorId: superAdmin.id,
          action: "DATABASE_SEED_INITIALIZED",
          entityType: "System",
          entityId: "seed-v1",
          metadata: {
            committees: 3,
            events: 2,
            blogPosts: 2,
          },
        },
      });
    }

    console.log("Seed işlemi başarıyla tamamlandı.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
