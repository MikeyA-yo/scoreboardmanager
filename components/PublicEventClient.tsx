"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { PublicEventDTO } from "@/types/models";
import { formatEventTitle, formatUpdatedAt } from "@/lib/scoreboard";
import { ExportActions } from "@/components/ExportActions";
import { Podium, ScoreboardTable } from "@/components/ScoreboardTable";

export default function PublicEventClient({
  initial,
  name,
}: {
  initial: PublicEventDTO;
  name: string;
}) {
  const [data, setData] = useState<PublicEventDTO>(initial);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    const id = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/events/${name}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Could not refresh the board");
          return;
        }
        setError(undefined);
        setData((current) => (json.updatedAt === current.updatedAt ? current : json));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not refresh the board");
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [name]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-muted">
            <span className="live-dot" aria-hidden="true" />
            Live board
          </div>
          <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            {formatEventTitle(data.name)}
          </h1>
          {data.description ? <p className="max-w-2xl text-muted">{data.description}</p> : null}
          <p className="text-xs text-muted" suppressHydrationWarning>
            Updates every 5s · Last change {formatUpdatedAt(data.updatedAt)}
          </p>
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:items-end">
          <ExportActions event={data} publicPath={`/event/${name}`} />
          <Link href={`/event/${name}/manage`} className="btn btn-ghost self-start sm:self-end">
            <Pencil size={16} aria-hidden="true" />
            I’m the scorekeeper
          </Link>
        </div>
      </div>

      <Podium event={data} />
      <ScoreboardTable event={data} />

      {error ? (
        <p className="text-sm text-red-700 dark:text-red-400" role="status">
          {error}
        </p>
      ) : null}
    </div>
  );
}
