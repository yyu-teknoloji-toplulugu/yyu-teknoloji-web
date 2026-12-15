import Link from "next/link";
import { EventGrid } from "@/components/events/event-grid";
import { getEvents } from "@/lib/api/events";

export const metadata = { title: "Etkinlikler" };

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function EventsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const results = await getEvents({ search: query });

  return (
    <main className="listing">
      <small className="yyu-stagger yyu-stagger-1">Etkinlik Programı</small>
      <h1 className="yyu-stagger yyu-stagger-2">Etkinlikler</h1>
      <form action="/etkinlikler" role="search" className="yyu-stagger yyu-stagger-3">
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Etkinlik veya yer ara"
          placeholder="Etkinlik veya yer ara"
        />
        <button className="action" type="submit">
          Ara
        </button>
      </form>
      {query && (
        <Link className="reset" href="/etkinlikler">
          Aramayı temizle ×
        </Link>
      )}
      {results.length > 0 ? (
        <EventGrid items={results} />
      ) : (
        <p>Eşleşen etkinlik bulunamadı.</p>
      )}
    </main>
  );
}
