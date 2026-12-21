import type { MetadataRoute } from "next";
import { webEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dev/",
          "/admin/",
          "/api/",
          "/profil",
          "/biletlerim",
          "/giris",
          "/hesap-aktivasyonu",
          "/sifre-sifirla",
          "/sifremi-unuttum",
        ],
      },
    ],
    sitemap: `${webEnv.siteUrl}/sitemap.xml`,
  };
}
