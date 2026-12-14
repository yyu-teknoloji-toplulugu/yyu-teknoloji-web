const plannedModules = [
  { name: "Etkinlikler & QR Bilet", route: "/etkinlikler" },
  { name: "Teknik Blog", route: "/blog" },
  { name: "Duyurular", route: "/duyurular" },
  { name: "Hakkımızda & Komiteler", route: "/hakkimizda" },
  { name: "Üyelik Başvurusu", route: "/basvuru" },
  { name: "Yönetim Paneli", route: "/admin" },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <span className="mb-4 inline-flex w-fit items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
        Monorepo Web İskeleti • Next.js App Router
      </span>

      <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
        Van YYÜ Teknoloji Topluluğu
      </h1>

      <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
        Kurumsal web sitesi, etkinlik kayıt &amp; QR check-in altyapısı, teknik
        blog ve yönetim paneli geliştirme ortamı hazır.
      </p>

      <section className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {plannedModules.map((moduleItem) => (
          <div
            key={moduleItem.route}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
          >
            <p className="font-medium text-slate-100">{moduleItem.name}</p>
            <p className="mt-1 font-mono text-xs text-slate-400">
              {moduleItem.route}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
}
