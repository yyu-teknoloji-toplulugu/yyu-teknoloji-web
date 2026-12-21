const defaultApiUrl = "http://localhost:4000/api/v1";
const defaultSiteUrl = "https://yyuteknoloji.org";

function normalizeOrigin(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export const webEnv = {
  apiUrl: normalizeOrigin(process.env.NEXT_PUBLIC_API_URL ?? defaultApiUrl),
  siteUrl: normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL ?? defaultSiteUrl),
} as const;
