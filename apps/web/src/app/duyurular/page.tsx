import Link from "next/link";
import { getAnnouncements } from "@/lib/api/community";
import { formatEventDate } from "@/lib/utils/date";

export const metadata = {
  title: "Duyurular",
  description: "Van YYÜ Teknoloji Topluluğu güncel duyuru ve bilgilendirmeleri.",
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function AnnouncementsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const announcements = await getAnnouncements(query);

  return (
    <main className="listing">
      <small className="yyu-stagger yyu-stagger-1">Güncel Duyurular</small>
      <h1 className="yyu-stagger yyu-stagger-2">Duyurular</h1>
      <form action="/duyurular" role="search" className="yyu-stagger yyu-stagger-3">
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Duyuru ara"
          placeholder="Duyuru başlığı veya içerik ara"
        />
        <button className="action" type="submit">
          Ara
        </button>
      </form>
      {query && (
        <Link className="reset" href="/duyurular">
          Aramayı temizle ×
        </Link>
      )}
      {announcements.length > 0 ? (
        <div className="info-grid">
          {announcements.map((item) => (
            <article className="info-card" key={item.id}>
              {item.isPinned && <span className="badge">Sabitlenen Duyuru</span>}
              <time dateTime={item.publishedAt}>
                {formatEventDate(item.publishedAt)}
              </time>
              <h3>{item.title}</h3>
              <p>{item.content}</p>
              <small>Yayınlayan: {item.author.fullName}</small>
            </article>
          ))}
        </div>
      ) : (
        <p>Eşleşen duyuru bulunamadı.</p>
      )}
    </main>
  );
}
