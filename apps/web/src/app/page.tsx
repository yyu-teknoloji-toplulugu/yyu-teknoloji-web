import Link from "next/link";
import { EventCountdown } from "@/components/events/event-countdown";
import { EventGrid } from "@/components/events/event-grid";
import { getBlogPosts } from "@/lib/api/blog";
import { getAnnouncements, getSponsors } from "@/lib/api/community";
import { getEvents, getNextUpcomingEvent } from "@/lib/api/events";
import { formatEventDate } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [events, next, announcements, sponsors, blogResult] = await Promise.all(
    [
      getEvents(),
      getNextUpcomingEvent(),
      getAnnouncements(),
      getSponsors(),
      getBlogPosts({ limit: 1 }),
    ],
  );

  const latestAnnouncement = announcements[0];
  const latestPost = blogResult.data[0];

  return (
    <main>
      <section className="hero" id="topluluk">
        <div>
          <small>Van Yüzüncü Yıl Üniversitesi</small>
          <h1>
            Birlikte öğren.
            <br />
            <em>Birlikte üret.</em>
          </h1>
          <p>
            Van YYÜ Teknoloji Topluluğu’nda atölyelere katıl, proje arkadaşlarını
            bul ve fikirlerini kampüste hayata geçir.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link className="action" href="/etkinlikler">
              Etkinlikleri keşfet ↗
            </Link>
            <Link className="reset" href="/basvuru">
              Topluluğa katıl →
            </Link>
          </div>
        </div>
        {next && (
          <Link className="feature" href={`/etkinlikler/${next.slug}`}>
            <div className="orbit" aria-hidden="true" />
            <small>Sıradaki etkinlik · Örnek</small>
            <h2>{next.title}</h2>
            <time dateTime={next.startsAt}>
              {formatEventDate(next.startsAt)}
            </time>
            <EventCountdown start={next.startsAt} />
          </Link>
        )}
      </section>
      <section>
        <div className="section-title">
          <h2>Etkinlikler</h2>
          <small>Örnek program</small>
        </div>
        <EventGrid items={events} />
      </section>
      <section className="updates" id="duyurular">
        <div>
          <h2>Duyurular</h2>
          {latestAnnouncement ? (
            <p>
              <strong>{latestAnnouncement.title}</strong> —{" "}
              <Link className="reset" href="/duyurular">
                Tüm duyurular ↗
              </Link>
            </p>
          ) : (
            <p>Henüz yayımlanmış duyuru yok.</p>
          )}
        </div>
        <div>
          <h2>Teknik blog</h2>
          {latestPost ? (
            <p>
              <strong>
                <Link href={`/blog/${latestPost.slug}`}>
                  {latestPost.title}
                </Link>
              </strong>{" "}
              —{" "}
              <Link className="reset" href="/blog">
                Tüm makaleler ↗
              </Link>
            </p>
          ) : (
            <p>Henüz yayımlanmış teknik yazı yok.</p>
          )}
        </div>
        <div>
          <h2>Paydaşlar</h2>
          {sponsors.length > 0 ? (
            <p>{sponsors.map((s) => `${s.name} (${s.tier})`).join(", ")}</p>
          ) : (
            <p>Henüz listelenen paydaş yok.</p>
          )}
        </div>
      </section>
    </main>
  );
}
