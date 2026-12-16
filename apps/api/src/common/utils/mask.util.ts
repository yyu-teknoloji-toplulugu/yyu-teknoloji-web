/** Masks an email address while keeping domain visibility for KVKK list views. */
export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}

/** Masks phone numbers while keeping the leading two and trailing two digits. */
export function maskPhone(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\s+/g, "");
  if (digits.length <= 4) return "****";
  return `${digits.slice(0, 2)}${"*".repeat(digits.length - 4)}${digits.slice(-2)}`;
}

/** Masks student numbers while keeping prefix and suffix digits. */
export function maskStudentNumber(studentNumber: string | null): string | null {
  if (!studentNumber) return null;
  const trimmed = studentNumber.trim();
  if (trimmed.length <= 4) return "****";
  return `${trimmed.slice(0, 3)}${"*".repeat(trimmed.length - 5)}${trimmed.slice(-2)}`;
}
