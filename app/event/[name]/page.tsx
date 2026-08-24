import type { Metadata } from "next";
import Link from "next/link";
import { getEventByName } from "@/lib/events";
import { formatEventTitle } from "@/lib/scoreboard";
import { eventMetaDescription } from "@/lib/seo";
import { computeTotals } from "@/types/models";
import PublicEventClient from "@/components/PublicEventClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ name: string }>;
}): Promise<Metadata> {
  const { name } = await params;
  const title = formatEventTitle(name);
  const event = await getEventByName(name);

  if (!event) {
    return {
      title: "Event not found",
      description: "This scoreboard does not exist.",
      robots: { index: false, follow: false },
    };
  }

  const description = eventMetaDescription({
    title,
    description: event.description,
    teams: event.teams.length,
    rounds: event.sessions.length,
  });

  return {
    title,
    description,
    alternates: { canonical: `/event/${name}` },
    openGraph: {
      title: `${title} · Live Scoreboard`,
      description,
      url: `/event/${name}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Live Scoreboard`,
      description,
    },
  };
}

export default async function PublicEventPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const event = await getEventByName(name);

  if (!event) {
    return (
      <div className="mx-auto max-w-lg space-y-4 px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Event not found</h1>
        <p className="text-muted">
          No scoreboard exists at <span translate="no">/event/{name}</span>. Check the name, or create a new event.
        </p>
        <Link href="/#create" className="btn btn-primary">
          Create an event
        </Link>
      </div>
    );
  }

  const initial = {
    name: event.name,
    description: event.description,
    teams: event.teams,
    sessions: event.sessions.map((session) => ({ name: session.name, scores: session.scores })),
    totals: computeTotals(event),
    updatedAt: event.updatedAt.toISOString?.() || String(event.updatedAt),
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <PublicEventClient initial={initial} name={name} />
    </div>
  );
}
