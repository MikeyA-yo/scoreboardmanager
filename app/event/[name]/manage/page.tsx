import type { Metadata } from "next";
import Link from "next/link";
import { getEventByName } from "@/lib/events";
import { formatEventTitle } from "@/lib/scoreboard";
import { computeTotals } from "@/types/models";
import ManageEventClient from "@/components/ManageEventClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ name: string }>;
}): Promise<Metadata> {
  const { name } = await params;
  const title = formatEventTitle(name);
  return {
    title: `Manage ${title}`,
    description: `Update round scores for ${title}. This page is for the scorekeeper.`,
    robots: { index: false, follow: false },
  };
}

export default async function ManageEventPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const event = await getEventByName(name);

  if (!event) {
    return (
      <div className="mx-auto max-w-lg space-y-4 px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Event not found</h1>
        <p className="text-muted">
          No scoreboard exists at <span translate="no">/event/{name}</span>.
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
    hasPassword: Boolean(event.managementPasswordHash),
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <ManageEventClient name={name} initial={initial} />
    </div>
  );
}
