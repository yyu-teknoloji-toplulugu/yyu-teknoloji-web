import type { CSSProperties } from "react";

interface CircuitNetworkProps {
  animateSignals: boolean;
  maxSignals: number;
}

const CIRCUIT_PATHS = [
  {
    id: "sig-1",
    d: "M180 190 L 420 190 L 490 260 L 820 260",
    baseColor: "#54E6C0",
    signalColor: "#00D4FF",
    endX: 820,
    endY: 260,
    cycleMs: 6200,
    delayMs: 400,
  },
  {
    id: "sig-2",
    d: "M960 170 L 1140 170 L 1210 240 L 1360 240",
    baseColor: "#287BFF",
    signalColor: "#2DD4BF",
    endX: 1360,
    endY: 240,
    cycleMs: 7400,
    delayMs: 2600,
  },
  {
    id: "sig-3",
    d: "M120 520 L 290 520 L 350 460 L 520 460",
    baseColor: "#22D3EE",
    signalColor: "#2878FF",
    endX: 520,
    endY: 460,
    cycleMs: 8200,
    delayMs: 4300,
  },
];

export function CircuitNetwork({
  animateSignals,
  maxSignals,
}: CircuitNetworkProps) {
  const activeSignals = animateSignals
    ? CIRCUIT_PATHS.slice(0, Math.max(0, maxSignals))
    : [];

  return (
    <div
      aria-hidden="true"
      style={{
        transform:
          "translate3d(var(--depth-circuit-x, 0px), var(--depth-circuit-y, 0px), 0)",
        transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="pointer-events-none absolute inset-0"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 820"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Statik devre hatları */}
        <g opacity="0.38">
          {CIRCUIT_PATHS.map((path) => (
            <path
              key={path.id}
              d={path.d}
              stroke={path.baseColor}
              strokeWidth="1"
              strokeOpacity="0.35"
              strokeDasharray="6 6"
            />
          ))}
          <circle cx="490" cy="260" r="3.5" fill="#54E6C0" fillOpacity="0.65" />
          <circle cx="820" cy="260" r="3.5" fill="#22D3EE" fillOpacity="0.65" />
          <circle cx="1140" cy="170" r="3.5" fill="#287BFF" fillOpacity="0.65" />
          <circle cx="350" cy="460" r="3" fill="#22D3EE" fillOpacity="0.5" />
        </g>

        {/* Akan enerji sinyalleri */}
        {activeSignals.map((sig) => (
          <g key={`active-${sig.id}`}>
            <path
              d={sig.d}
              pathLength={100}
              stroke={sig.signalColor}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="14 114"
              className="yyu-bg-circuit-signal"
              style={
                {
                  "--sig-cycle": `${sig.cycleMs}ms`,
                  "--sig-delay": `${sig.delayMs}ms`,
                } as CSSProperties
              }
            />
            <circle
              cx={sig.endX}
              cy={sig.endY}
              r="4.5"
              fill={sig.signalColor}
              className="yyu-bg-node-glow"
              style={
                {
                  "--sig-cycle": `${sig.cycleMs}ms`,
                  "--sig-delay": `${sig.delayMs}ms`,
                } as CSSProperties
              }
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
