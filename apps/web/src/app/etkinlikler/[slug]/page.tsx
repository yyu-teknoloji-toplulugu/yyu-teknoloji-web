import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventBySlug } from "@/lib/api/events";
import { formatEventDate } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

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
    <main className="listing">
      <Link className="reset" href="/etkinlikler">
        ← Tüm etkinlikler
      </Link>
      <article className="yyu-stagger yyu-stagger-2">
        <small>Topluluk Etkinliği</small>
        <h1>{event.title}</h1>
        <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
        <p>{event.location}</p>
        <p>{event.description}</p>
      </article>
    </main>
  );
}
