import { createHash, randomBytes } from "node:crypto";

const TURKISH_CHAR_MAP: Record<string, string> = {
  ç: "c",
  Ç: "c",
  ğ: "g",
  Ğ: "g",
  ı: "i",
  İ: "i",
  ö: "o",
  Ö: "o",
  ş: "s",
  Ş: "s",
  ü: "u",
  Ü: "u",
};

/** Converts Turkish and Unicode titles into URL-safe lowercase kebab slugs. */
export function slugifyTr(input: string): string {
  const mapped = input
    .split("")
    .map((ch) => TURKISH_CHAR_MAP[ch] ?? ch)
    .join("");

  return mapped
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Estimates reading time in minutes (minimum 1) at ~200 words/minute. */
export function calculateReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/** Generates a cryptographically random 48-char hex token for event QR tickets. */
export function generateQrToken(): string {
  return randomBytes(24).toString("hex");
}

/** Formats QR payload shared between Web and Mobile applications. */
export function formatQrPayload(eventId: string, qrToken: string): string {
  return `YYU-EVT:${eventId}:${qrToken}`;
}

/** Extracts raw token from either a full `YYU-EVT:<eventId>:<token>` payload or raw token. */
export function extractQrToken(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (trimmed.startsWith("YYU-EVT:")) {
    const parts = trimmed.split(":");
    return parts[2]?.trim() ?? "";
  }
  return trimmed;
}

/** One-way hashes IP addresses for KVKK-compliant audit logs. */
export function hashIp(ip: string | undefined): string | null {
  if (!ip) return null;
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}
