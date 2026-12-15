import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { getEventBySlug } from "@/lib/api/events";
import { formatEventDate } from "@/lib/utils/date";

type Props = { params: Promise<{ slug: string }> };

async function resolveEvent(params: Props["params"]) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    notFound();
  }
  return event;
}

export async function generateMetadata({ params }: Props) {
  const event = await resolveEvent(params);
  return { title: event.title, description: event.summary };
}

export default async function EventPage({ params }: Props) {
  const event = await resolveEvent(params);

  return (
    <main id="main-content" className="listing">
      <Reveal variant="up">
        <Link className="reset" href="/etkinlikler">
          <Icon name="arrow-left" size={16} />
          <span>Tüm etkinliklere dön</span>
        </Link>

        <article className="detail-card">
          <span className="badge">
            <Icon name="calendar" size={13} />
            <span>
              {event.committee ? event.committee.name : "Topluluk Etkinliği"}
            </span>
          </span>
          <h1>{event.title}</h1>

          <div className="detail-meta-list">
            <div className="detail-meta-pill">
              <Icon name="calendar" size={16} />
              <time dateTime={event.startsAt}>
                {formatEventDate(event.startsAt)}
              </time>
            </div>
            <div className="detail-meta-pill">
              <Icon name="map-pin" size={16} />
              <span>{event.location}</span>
            </div>
            {event.capacity !== null && (
              <div className="detail-meta-pill">
                <Icon name="users" size={16} />
                <span>Kontenjan: {event.capacity} kişi</span>
              </div>
            )}
          </div>

          <p>{event.description}</p>
        </article>
      </Reveal>
    </main>
  );
}
