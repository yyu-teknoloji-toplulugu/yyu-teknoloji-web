interface CursorSpotlightProps {
  diameter: number;
  opacity: number;
}

export function CursorSpotlight({ diameter, opacity }: CursorSpotlightProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: `${diameter}px`,
        height: `${diameter}px`,
        opacity: "var(--bg-spot-opacity, 0)",
        transform:
          "translate3d(calc(var(--bg-spot-x, 50%) - 50%), calc(var(--bg-spot-y, 50%) - 50%), 0)",
        background: `radial-gradient(circle, rgba(0, 212, 255, ${opacity}) 0%, rgba(40, 120, 255, ${(opacity * 0.54).toFixed(3)}) 35%, transparent 70%)`,
        transition: "opacity 280ms ease",
      }}
      className="pointer-events-none absolute left-0 top-0 rounded-full"
    />
  );
}
