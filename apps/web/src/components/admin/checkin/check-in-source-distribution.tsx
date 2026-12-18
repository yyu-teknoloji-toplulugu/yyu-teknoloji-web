interface CheckInSourceDistributionProps {
  cameraAttempts: number;
  manualAttempts: number;
}

export function CheckInSourceDistribution({
  cameraAttempts,
  manualAttempts,
}: CheckInSourceDistributionProps) {
  const total = cameraAttempts + manualAttempts;
  const cameraPct = total > 0 ? Math.round((cameraAttempts / total) * 100) : 0;
  const manualPct = total > 0 ? 100 - cameraPct : 0;

  return (
    <div className="space-y-2 rounded-xl border border-[#1B2B43] bg-[#081321] p-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-[#F5F9FF]">Doğrulama Kaynağı</span>
        {total > 0 ? (
          <span className="font-mono text-[11px] tabular-nums text-[#A8B8CD]">
            %{cameraPct} / %{manualPct}
          </span>
        ) : null}
      </div>

      <div
        aria-hidden="true"
        className="flex h-2 w-full overflow-hidden rounded-full bg-[#112039]"
      >
        {total > 0 ? (
          <>
            <div
              className="h-full bg-[#2DD4BF] transition-all duration-200"
              style={{ width: `${cameraPct}%` }}
            />
            <div
              className="h-full bg-[#2878FF] transition-all duration-200"
              style={{ width: `${manualPct}%` }}
            />
          </>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
        <span className="inline-flex items-center gap-1.5 text-[#A8B8CD]">
          <span className="h-2 w-2 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
          Kamera:{" "}
          <strong className="font-mono text-[#F5F9FF]">{cameraAttempts}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#A8B8CD]">
          <span className="h-2 w-2 rounded-full bg-[#2878FF]" aria-hidden="true" />
          Manuel:{" "}
          <strong className="font-mono text-[#F5F9FF]">{manualAttempts}</strong>
        </span>
      </div>
    </div>
  );
}
