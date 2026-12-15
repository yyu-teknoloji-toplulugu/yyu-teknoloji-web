import Link from "next/link";
import { EventGrid } from "@/components/events/event-grid";
import { Icon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";
import { getEvents } from "@/lib/api/events";

export const metadata = {
  title: "Etkinlikler",
  description:
    "Van YYÜ Teknoloji Topluluğu atölye, hackathon ve seminer programı.",
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function EventsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const results = await getEvents({ search: query });

  return (
    <main id="main-content" className="listing">
      <Reveal variant="up">
        <PageHeader
          eyebrow="Etkinlik Programı"
          icon="calendar"
          title="Etkinlikler"
          description="Kampüs içi teknik atölyeler, açık kaynak buluşmaları ve dönemsel hackathon takvimimizi keşfet."
          meta={
            <span className="badge badge--neutral">
              {results.length} etkinlik
            </span>
          }
        />
      </Reveal>

      <Reveal delay={70} variant="up">
        <div className="search-bar-wrap">
          <form
            action="/etkinlikler"
            role="search"
            aria-label="Etkinlik arama"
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
                aria-label="Etkinlik veya yer ara"
                placeholder="Etkinlik başlığı veya konum ara..."
              />
            </div>
            <button className="action" type="submit">
              Ara
            </button>
          </form>

          {query && (
            <div className="search-status" aria-live="polite">
              <span>
                <strong>“{query}”</strong> için {results.length} sonuç bulundu
              </span>
              <Link className="reset-chip" href="/etkinlikler">
                <span>Aramayı temizle</span>
                <Icon name="x" size={14} />
              </Link>
            </div>
          )}
        </div>
      </Reveal>

      {results.length > 0 ? (
        <EventGrid items={results} />
      ) : (
        <Reveal variant="fade">
          <div className="empty-state" role="status">
            <span className="card-icon">
              <Icon name="calendar" size={20} />
            </span>
            <h2>Eşleşen etkinlik bulunamadı</h2>
            <p>
              Farklı bir anahtar kelime deneyebilir veya tüm etkinlikleri
              görüntülemek için aramayı temizleyebilirsin.
            </p>
            {query && (
              <Link className="action-secondary" href="/etkinlikler">
                <span>Tüm etkinlikleri göster</span>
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
