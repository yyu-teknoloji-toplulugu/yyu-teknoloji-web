interface CommunityLogoProps {
  size?: "sm" | "lg";
  className?: string;
}

export function CommunityLogo({
  size = "sm",
  className = "",
}: CommunityLogoProps) {
  const sizeClass =
    size === "lg"
      ? "h-20 w-20 text-xl shadow-[0_0_36px_rgba(0,212,255,0.35)]"
      : "h-9 w-9 text-xs";

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-mint)] font-mono font-extrabold text-[var(--bg-primary)] select-none ${sizeClass} ${className}`}
    >
      YYÜ
    </span>
  );
}
