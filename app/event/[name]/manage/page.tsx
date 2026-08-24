import Link from "next/link";
import { getDb } from "@/lib/mongodb";
import { formatEventTitle } from "@/lib/scoreboard";
import { EventDoc, computeTotals } from "@/types/models";
import ManageEventClient from "@/components/ManageEventClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return {
    title: `Manage ${formatEventTitle(name)}`,
    description: `Update scores for ${formatEventTitle(name)}.`,
  };
}

export default async function ManageEventPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const db = await getDb();
  const event = await db.collection<EventDoc>("events").findOne({ name });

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
