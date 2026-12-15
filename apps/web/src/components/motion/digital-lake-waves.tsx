interface DigitalLakeWavesProps {
  compact?: boolean;
  expanding?: boolean;
}

export function DigitalLakeWaves({
  compact = false,
  expanding = false,
}: DigitalLakeWavesProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 720"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full transition-transform duration-500 ease-out ${
        expanding ? "scale-110 opacity-40" : "scale-100 opacity-90"
      }`}
    >
      <defs>
        <linearGradient id="yyuWaveDeep" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#071525" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#2878FF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#071525" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="yyuWaveCyan" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2878FF" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#00D4FF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="yyuWaveMint" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#2DD4BF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#00D4FF" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Katman 1: Derin Mavi Arka Plan Dalgası */}
      <g className="yyu-wave-layer-1">
        <path
          d="M-120 430 C 180 350, 440 500, 740 400 C 1020 310, 1240 450, 1560 365"
          stroke="url(#yyuWaveDeep)"
          strokeWidth="1.4"
          className="yyu-wave-draw"
        />
      </g>

      {/* Katman 2: Elektrik Mavisi Enerji Dalgası (Masaüstü) */}
      {!compact && (
        <g className="yyu-wave-layer-2">
          <path
            d="M-120 475 C 210 390, 490 545, 780 435 C 1050 335, 1270 490, 1560 405"
            stroke="#2878FF"
            strokeOpacity="0.48"
            strokeWidth="1.2"
            className="yyu-wave-draw"
          />
        </g>
      )}

      {/* Katman 3: Parlak Camgöbeği Ana Dalga */}
      <g className="yyu-wave-layer-3">
        <path
          d="M-120 515 C 240 440, 520 570, 810 470 C 1090 375, 1300 520, 1560 445"
          stroke="url(#yyuWaveCyan)"
          strokeWidth="1.6"
          className="yyu-wave-draw"
        />
      </g>

      {/* Katman 4: Turkuaz Yansıma Dalgası (Masaüstü) */}
      {!compact && (
        <g className="yyu-wave-layer-4">
          <path
            d="M-120 560 C 260 485, 550 610, 840 510 C 1120 415, 1330 560, 1560 485"
            stroke="url(#yyuWaveMint)"
            strokeWidth="1.1"
            className="yyu-wave-draw"
          />
        </g>
      )}
    </svg>
  );
}
