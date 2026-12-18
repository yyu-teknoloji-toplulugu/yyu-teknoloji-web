export function TicketSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2" aria-label="Biletler yükleniyor">
      {[0, 1].map((idx) => (
        <div
          key={idx}
          className="h-48 animate-pulse rounded-[22px] border border-[#28364C] bg-[#0C182B] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 rounded bg-[#060E1C]" />
            <div className="h-6 w-24 rounded-full bg-[#060E1C]" />
          </div>
          <div className="h-6 w-3/4 rounded bg-[#060E1C]" />
          <div className="h-4 w-1/2 rounded bg-[#060E1C]" />
          <div className="h-10 w-36 rounded-xl bg-[#060E1C]" />
        </div>
      ))}
    </div>
  );
}
