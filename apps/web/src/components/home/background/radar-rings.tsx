import type { CSSProperties } from "react";

interface RadarRingsProps {
  animate: boolean;
  ringCount: number;
  durationMs: number;
  showOrbit: boolean;
}

export function RadarRings({
  animate,
  ringCount,
  durationMs,
  showOrbit,
}: RadarRingsProps) {
  const rings = Array.from({ length: Math.min(3, Math.max(0, ringCount)) });

  return (
    <div
      aria-hidden="true"
      style={{
        transform:
          "translate3d(var(--depth-radar-x, 0px), var(--depth-radar-y, 0px), 0)",
        transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="pointer-events-none absolute inset-0"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 820"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Mevcut statik eşmerkezli çemberler */}
        <circle
          cx="720"
          cy="410"
          r="210"
          stroke="#287BFF"
          strokeOpacity="0.16"
        />
        <circle
          cx="720"
          cy="410"
          r="320"
          stroke="#22D3EE"
          strokeOpacity="0.1"
        />

        {/* Genişleyen radar halkaları */}
        {animate &&
          rings.map((_, idx) => (
            <circle
              key={idx}
              cx="720"
              cy="410"
              r="250"
              stroke="#00D4FF"
              strokeWidth="1"
              className="yyu-bg-radar-ring"
              style={
                {
                  "--radar-duration": `${durationMs}ms`,
                  "--radar-delay": `${idx * 2500}ms`,
                } as CSSProperties
              }
            />
          ))}

        {/* İnce yörünge enerji noktası */}
        {animate && showOrbit && (
          <g className="yyu-bg-radar-orbit">
            <circle
              cx="720"
              cy="90"
              r="3"
              fill="#2DD4BF"
              fillOpacity="0.55"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
