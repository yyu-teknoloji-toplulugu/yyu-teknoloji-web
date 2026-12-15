import Link from "next/link";
import { EventCountdown } from "@/components/events/event-countdown";
import { EventGrid } from "@/components/events/event-grid";
import { Icon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { getAnnouncements, getSponsors } from "@/lib/api/community";
import { getEvents, getNextUpcomingEvent } from "@/lib/api/events";
import { formatEventDate } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [events, next, announcements, sponsors] = await Promise.all([
    getEvents(),
    getNextUpcomingEvent(),
    getAnnouncements(),
    getSponsors(),
  ]);

  const latestAnnouncement = announcements[0];

  return (
    <main id="main-content">
      <section className="hero" id="topluluk" aria-labelledby="hero-title">
        <div>
          <Reveal delay={0} variant="up">
            <span className="eyebrow-pill">
              <span className="eyebrow-pill__dot" aria-hidden="true" />
              <span>Van Yüzüncü Yıl Üniversitesi</span>
            </span>
          </Reveal>
          <Reveal delay={70} variant="up">
            <h1 id="hero-title">
              Birlikte öğren.
              <br />
              <em>Birlikte üret.</em>
            </h1>
          </Reveal>
          <Reveal delay={140} variant="up">
            <p>
              Van YYÜ Teknoloji Topluluğu’nda atölyelere katıl, proje
              arkadaşlarını bul ve fikirlerini kampüste hayata geçir.
            </p>
          </Reveal>
          <Reveal delay={210} variant="up">
            <div className="hero-actions">
              <Link className="action" href="/etkinlikler">
                <span>Etkinlikleri keşfet</span>
                <Icon name="arrow-up-right" size={16} className="icon-arrow" />
              </Link>
              <Link className="action-secondary" href="/basvuru">
                <span>Topluluğa katıl</span>
                <Icon
                  name="arrow-right"
                  size={16}
                  className="icon-arrow icon-arrow--right"
                />
              </Link>
            </div>
          </Reveal>
        </div>

        {next && (
          <Reveal delay={160} variant="scale">
            <Link
              className="feature"
              href={`/etkinlikler/${next.slug}`}
              aria-label={`Sıradaki etkinlik: ${next.title}`}
            >
              <div className="orbit" aria-hidden="true" />
              <span className="badge">
                <Icon name="sparkles" size={13} />
                <span>Sıradaki etkinlik</span>
              </span>
              <h2>{next.title}</h2>
              <div className="feature__meta">
                <span className="feature__meta-item">
                  <Icon name="calendar" size={15} />
                  <time dateTime={next.startsAt}>
                    {formatEventDate(next.startsAt)}
                  </time>
                </span>
                <span className="feature__meta-item">
                  <Icon name="map-pin" size={15} />
                  <span>{next.location}</span>
                </span>
              </div>
              <EventCountdown start={next.startsAt} />
            </Link>
          </Reveal>
        )}
      </section>

      <section aria-labelledby="home-events-title">
        <Reveal variant="up">
          <div className="section-title">
            <div className="section-title__group">
              <small>ETKİNLİK TAKVİMİ</small>
              <h2 id="home-events-title">Yaklaşan Etkinlikler</h2>
            </div>
            <Link className="section-link" href="/etkinlikler">
              <span>Tüm etkinlikler</span>
              <Icon
                name="arrow-right"
                size={16}
                className="icon-arrow icon-arrow--right"
              />
            </Link>
          </div>
        </Reveal>
        <EventGrid items={events} />
      </section>

      <section
        className="updates-section"
        id="duyurular"
        aria-labelledby="home-updates-title"
      >
        <Reveal variant="up">
          <div className="section-title">
            <div className="section-title__group">
              <small>TOPLULUK AKIŞI</small>
              <h2 id="home-updates-title">Güncel Başlıklar</h2>
            </div>
          </div>
        </Reveal>

        <div className="updates">
          <Reveal delay={0} variant="up">
            <article className="update-card">
              <div className="card-head">
                <span className="card-icon">
                  <Icon name="megaphone" size={20} />
                </span>
                <span className="badge">Duyurular</span>
              </div>
              <h2>Güncel Duyurular</h2>
              {latestAnnouncement ? (
                <p>
                  <strong>{latestAnnouncement.title}</strong> —{" "}
                  {latestAnnouncement.content}
                </p>
              ) : (
                <p>Henüz yayımlanmış duyuru yok.</p>
              )}
              <div className="update-card__footer">
                <Link className="section-link" href="/duyurular">
                  <span>Tüm duyurular</span>
                  <Icon
                    name="arrow-up-right"
                    size={15}
                    className="icon-arrow"
                  />
                </Link>
              </div>
            </article>
          </Reveal>

          <Reveal delay={90} variant="up">
            <article className="update-card">
              <div className="card-head">
                <span className="card-icon card-icon--electric">
                  <Icon name="book" size={20} />
                </span>
                <span className="badge badge--neutral">Yakında</span>
              </div>
              <h2>Teknik Blog</h2>
              <p>
                Üyelerimizin yazılım, yapay zekâ ve tasarım rehberlerini
                paylaşacağı teknik yayın modülü yakında yayında (#11).
              </p>
              <div className="update-card__footer">
                <Link className="section-link" href="/hakkimizda">
                  <span>Komiteleri incele</span>
                  <Icon
                    name="arrow-right"
                    size={15}
                    className="icon-arrow icon-arrow--right"
                  />
                </Link>
              </div>
            </article>
          </Reveal>

          <Reveal delay={180} variant="up">
            <article className="update-card">
              <div className="card-head">
                <span className="card-icon">
                  <Icon name="users" size={20} />
                </span>
                <span className="badge badge--neutral">Ekosistem</span>
              </div>
              <h2>Paydaşlar</h2>
              {sponsors.length > 0 ? (
                <>
                  <p>
                    Topluluk etkinliklerimize ve öğrenci projelerimize destek
                    veren ekosistem paydaşlarımız:
                  </p>
                  <div className="sponsor-pills">
                    {sponsors.map((sponsor) => (
                      <span key={sponsor.id} className="badge">
                        {sponsor.name} · {sponsor.tier}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p>Henüz listelenen paydaş yok.</p>
              )}
            </article>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
