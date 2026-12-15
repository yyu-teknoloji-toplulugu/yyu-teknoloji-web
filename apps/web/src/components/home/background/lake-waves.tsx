import type { CSSProperties } from "react";

interface LakeWavesProps {
  animate: boolean;
  layerCount: number;
  primaryDurationMs: number;
  secondaryDurationMs: number;
}

export function LakeWaves({
  animate,
  layerCount,
  primaryDurationMs,
  secondaryDurationMs,
}: LakeWavesProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        transform:
          "translate3d(var(--depth-wave-x, 0px), var(--depth-wave-y, 0px), 0)",
        transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        className="h-full w-full opacity-50"
        viewBox="-160 0 1760 820"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Katman 01: Derin Elektrik Mavisi */}
        <g
          className={animate ? "yyu-bg-wave-1" : ""}
          style={
            {
              "--wave-d1": `${secondaryDurationMs}ms`,
            } as CSSProperties
          }
        >
          <path
            d="M-240 660 C 160 560, 440 730, 790 615 C 1120 510, 1380 660, 1740 545"
            stroke="#287BFF"
            strokeWidth="1.2"
            strokeOpacity="0.4"
          />
        </g>

        {/* Katman 02: Camgöbeği / Turkuaz Yansıma */}
        {layerCount >= 2 && (
          <g
            className={animate ? "yyu-bg-wave-2" : ""}
            style={
              {
                "--wave-d2": `${primaryDurationMs}ms`,
              } as CSSProperties
            }
          >
            <path
              d="M-240 610 C 140 510, 420 680, 740 570 C 1060 470, 1340 620, 1740 500"
              stroke="#22D3EE"
              strokeWidth="1.4"
              strokeOpacity="0.48"
            />
          </g>
        )}

        {/* Katman 03: Hafif Dikey Işık Yansıması */}
        {layerCount >= 3 && (
          <g className={animate ? "yyu-bg-wave-3" : ""}>
            <path
              d="M-240 695 C 200 615, 480 755, 830 655 C 1140 565, 1400 695, 1740 595"
              stroke="#54E6C0"
              strokeWidth="1"
              strokeOpacity="0.28"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
