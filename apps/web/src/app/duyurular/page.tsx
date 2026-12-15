import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";
import { getAnnouncements } from "@/lib/api/community";
import { formatEventDate } from "@/lib/utils/date";

export const metadata = {
  title: "Duyurular",
  description:
    "Van YYÜ Teknoloji Topluluğu güncel duyuru ve bilgilendirmeleri.",
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function AnnouncementsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const announcements = await getAnnouncements(query);

  return (
    <main id="main-content" className="listing">
      <Reveal variant="up">
        <PageHeader
          eyebrow="Güncel Bilgilendirmeler"
          icon="megaphone"
          title="Duyurular"
          description="Komite başvuruları, yeni proje çağrıları ve dönem içi topluluk güncellemelerini buradan takip edebilirsin."
          meta={
            <span className="badge badge--neutral">
              {announcements.length} duyuru
            </span>
          }
        />
      </Reveal>

      <Reveal delay={70} variant="up">
        <div className="search-bar-wrap">
          <form
            action="/duyurular"
            role="search"
            aria-label="Duyuru arama"
            className="search-form"
          >
            <div className="search-input-wrap">
              <Icon
                name="search"
                size={18}
                className="search-input-icon"
              />
              <input
                key={query}
                type="search"
                name="q"
                className="search-input"
                defaultValue={query}
                aria-label="Duyuru ara"
                placeholder="Duyuru başlığı veya içerik ara..."
              />
            </div>
            <button className="action" type="submit">
              Ara
            </button>
          </form>

          {query && (
            <div className="search-status" aria-live="polite">
              <span>
                <strong>“{query}”</strong> için {announcements.length} sonuç
                bulundu
              </span>
              <Link className="reset-chip" href="/duyurular">
                <span>Aramayı temizle</span>
                <Icon name="x" size={14} />
              </Link>
            </div>
          )}
        </div>
      </Reveal>

      {announcements.length > 0 ? (
        <div className="info-grid">
          {announcements.map((item, index) => (
            <Reveal
              key={item.id}
              delay={Math.min(index * 80, 320)}
              variant="up"
            >
              <article
                className={`info-card${item.isPinned ? " info-card--pinned" : ""}`}
              >
                <div className="card-head">
                  <span className="event-card__date">
                    <Icon name="calendar" size={15} />
                    <time dateTime={item.publishedAt}>
                      {formatEventDate(item.publishedAt)}
                    </time>
                  </span>
                  {item.isPinned && (
                    <span className="badge">
                      <Icon name="pin" size={13} />
                      <span>Sabitlenen Duyuru</span>
                    </span>
                  )}
                </div>
                <h3>{item.title}</h3>
                <p>{item.content}</p>
                <div className="info-card__footer">
                  <span className="meta-inline">
                    <Icon name="users" size={15} />
                    <span>Yayınlayan: {item.author.fullName}</span>
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <Reveal variant="fade">
          <div className="empty-state" role="status">
            <span className="card-icon">
              <Icon name="megaphone" size={20} />
            </span>
            <h2>Eşleşen duyuru bulunamadı</h2>
            <p>
              Farklı bir arama ifadesi deneyebilir veya tüm duyuruları görmek
              için filtreyi temizleyebilirsin.
            </p>
            {query && (
              <Link className="action-secondary" href="/duyurular">
                <span>Tüm duyuruları göster</span>
                <Icon
                  name="arrow-right"
                  size={16}
                  className="icon-arrow icon-arrow--right"
                />
              </Link>
            )}
          </div>
        </Reveal>
      )}
    </main>
  );
}
