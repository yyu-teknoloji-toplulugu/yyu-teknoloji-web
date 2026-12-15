import type { CSSProperties } from "react";

interface FloatingParticlesProps {
  animate: boolean;
  count: number;
}

const DETERMINISTIC_PARTICLES = [
  { left: "8%", top: "18%", size: 2, opacity: 0.24, dx: "22px", dy: "-18px", dur: 16, delay: 0, diamond: false, color: "#00D4FF" },
  { left: "14%", top: "42%", size: 1.5, opacity: 0.18, dx: "-16px", dy: "24px", dur: 20, delay: -3, diamond: false, color: "#2878FF" },
  { left: "11%", top: "74%", size: 2.5, opacity: 0.28, dx: "28px", dy: "-20px", dur: 18, delay: -5, diamond: true, color: "#2DD4BF" },
  { left: "22%", top: "24%", size: 1.5, opacity: 0.16, dx: "18px", dy: "22px", dur: 22, delay: -2, diamond: false, color: "#00D4FF" },
  { left: "86%", top: "22%", size: 2, opacity: 0.26, dx: "-24px", dy: "16px", dur: 17, delay: -4, diamond: false, color: "#2DD4BF" },
  { left: "91%", top: "48%", size: 2.5, opacity: 0.22, dx: "-18px", dy: "-26px", dur: 21, delay: -7, diamond: true, color: "#00D4FF" },
  { left: "84%", top: "72%", size: 2, opacity: 0.3, dx: "-22px", dy: "-18px", dur: 15, delay: -1, diamond: false, color: "#2878FF" },
  { left: "77%", top: "16%", size: 1.5, opacity: 0.2, dx: "16px", dy: "20px", dur: 24, delay: -6, diamond: false, color: "#00D4FF" },
  { left: "6%", top: "58%", size: 2, opacity: 0.22, dx: "24px", dy: "-14px", dur: 19, delay: -8, diamond: false, color: "#2DD4BF" },
  { left: "94%", top: "64%", size: 1.5, opacity: 0.18, dx: "-20px", dy: "22px", dur: 23, delay: -3, diamond: false, color: "#2878FF" },
  { left: "26%", top: "82%", size: 2, opacity: 0.24, dx: "30px", dy: "-16px", dur: 18, delay: -9, diamond: false, color: "#00D4FF" },
  { left: "74%", top: "84%", size: 2.5, opacity: 0.26, dx: "-26px", dy: "-22px", dur: 16, delay: -4, diamond: true, color: "#2DD4BF" },
  { left: "18%", top: "12%", size: 1.5, opacity: 0.14, dx: "15px", dy: "18px", dur: 25, delay: -11, diamond: false, color: "#2878FF" },
  { left: "81%", top: "11%", size: 2, opacity: 0.2, dx: "-18px", dy: "16px", dur: 21, delay: -6, diamond: false, color: "#00D4FF" },
  { left: "4%", top: "30%", size: 2, opacity: 0.18, dx: "20px", dy: "24px", dur: 22, delay: -2, diamond: false, color: "#2DD4BF" },
  { left: "95%", top: "31%", size: 2, opacity: 0.2, dx: "-20px", dy: "20px", dur: 19, delay: -5, diamond: false, color: "#00D4FF" },
  { left: "34%", top: "88%", size: 1.5, opacity: 0.16, dx: "22px", dy: "-16px", dur: 24, delay: -10, diamond: false, color: "#2878FF" },
  { left: "66%", top: "89%", size: 2, opacity: 0.2, dx: "-22px", dy: "-18px", dur: 20, delay: -7, diamond: false, color: "#2DD4BF" },
  { left: "42%", top: "12%", size: 1.5, opacity: 0.14, dx: "16px", dy: "15px", dur: 23, delay: -8, diamond: false, color: "#00D4FF" },
  { left: "58%", top: "13%", size: 2, opacity: 0.15, dx: "-18px", dy: "16px", dur: 22, delay: -4, diamond: false, color: "#2878FF" },
];

export function FloatingParticles({ animate, count }: FloatingParticlesProps) {
  const items = DETERMINISTIC_PARTICLES.slice(0, Math.max(0, count));

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      style={{
        transform:
          "translate3d(var(--depth-particle-x, 0px), var(--depth-particle-y, 0px), 0)",
        transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {items.map((p, index) => (
        <span
          key={index}
          style={
            {
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              opacity: p.opacity,
              borderRadius: p.diamond ? "1px" : "9999px",
              transform: p.diamond ? "rotate(45deg)" : undefined,
              "--p-opacity": p.opacity,
              "--p-dx": p.dx,
              "--p-dy": p.dy,
              "--p-duration": `${p.dur}s`,
              "--p-delay": `${p.delay}s`,
            } as CSSProperties
          }
          className={`absolute ${animate ? "yyu-bg-particle" : ""}`}
        />
      ))}
    </div>
  );
}
