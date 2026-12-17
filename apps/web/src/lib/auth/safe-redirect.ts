const ALLOWED_RETURN_PREFIXES = [
  "/etkinlikler",
  "/biletlerim",
  "/hakkimizda",
  "/duyurular",
  "/basvuru",
  "/blog",
];

export function resolveSafeMemberReturnTo(
  rawReturnTo: string | null | undefined,
  fallback = "/biletlerim",
): string {
  if (!rawReturnTo) return fallback;
  const trimmed = rawReturnTo.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (trimmed.includes("://") || trimmed.includes("\\")) return fallback;

  if (trimmed === "/") return "/";
  const isAllowed = ALLOWED_RETURN_PREFIXES.some(
    (prefix) => trimmed === prefix || trimmed.startsWith(`${prefix}/`),
  );

  return isAllowed ? trimmed : fallback;
}
