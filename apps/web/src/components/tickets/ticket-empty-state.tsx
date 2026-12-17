import Link from "next/link";

export function TicketEmptyState({
  message = "Henüz bir etkinlik biletiniz bulunmuyor.",
}: {
  message?: string;
}) {
  return (
    <section className="rounded-[22px] border border-[#28364C] bg-[#0C182B] p-8 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#28364C] bg-[#060E1C] text-[#68F4CE]">
        <svg
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
          <path d="M13 5v2" />
          <path d="M13 17v2" />
          <path d="M13 11v2" />
        </svg>
      </div>
      <p className="text-sm font-medium text-[#F5F8FF]">{message}</p>
      <div>
        <Link
          href="/etkinlikler"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[#2878FF] px-5 text-xs font-semibold text-white transition hover:brightness-110"
        >
          Etkinlikleri Keşfet
        </Link>
      </div>
    </section>
  );
}
