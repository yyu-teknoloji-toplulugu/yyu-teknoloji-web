import { BlogPreview } from "@/components/home/blog-preview";
import { CinematicHero } from "@/components/home/cinematic-hero";
import { CommitteeShowcase } from "@/components/home/committee-showcase";
import { CommunityIntroduction } from "@/components/home/community-introduction";
import { EventsSection } from "@/components/home/events-section";
import { JoinCommunity } from "@/components/home/join-community";
import { PartnersSection } from "@/components/home/partners-section";
import { DigitalLakeIntro } from "@/components/motion/digital-lake-intro";
import { getCommittees, getSponsors } from "@/lib/api/community";
import { getEvents, getNextUpcomingEvent } from "@/lib/api/events";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [events, nextEvent, committees, sponsors] = await Promise.all([
    getEvents(),
    getNextUpcomingEvent(),
    getCommittees(),
    getSponsors(),
  ]);

  return (
    <main>
      <DigitalLakeIntro />
      <CinematicHero />
      <CommunityIntroduction
        committeeCount={committees.length}
        upcomingEventCount={events.length}
      />
      <CommitteeShowcase committees={committees} />
      <EventsSection events={events} featuredEvent={nextEvent} />
      <BlogPreview />
      <PartnersSection sponsors={sponsors} />
      <JoinCommunity />
    </main>
  );
}
