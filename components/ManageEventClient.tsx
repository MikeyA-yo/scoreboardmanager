"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Lock, Plus, Save } from "lucide-react";
import { PublicEventDTO, computeTotals } from "@/types/models";
import { formatEventTitle, parseScore } from "@/lib/scoreboard";
import { ExportActions } from "@/components/ExportActions";
import { ScoreboardTable } from "@/components/ScoreboardTable";

const passwordKey = (name: string) => `sb:v1:pw:${name}`;

function readPassword(name: string) {
  try {
    return sessionStorage.getItem(passwordKey(name)) ?? "";
  } catch {
    return "";
  }
}

function writePassword(name: string, value: string) {
  try {
    sessionStorage.setItem(passwordKey(name), value);
  } catch {
    // private mode / quota
  }
}

export default function ManageEventClient({
  name,
  initial,
}: {
  name: string;
  initial: PublicEventDTO;
}) {
  const [event, setEvent] = useState<PublicEventDTO>(initial);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initial.sessions));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [message, setMessage] = useState<string | undefined>();
  const [managementPassword, setManagementPassword] = useState("");
  const [newSessionName, setNewSessionName] = useState(`Round ${initial.sessions.length + 1}`);
  const [newScores, setNewScores] = useState<number[]>(() => new Array(initial.teams.length).fill(0));

  const dirty = event ? JSON.stringify(event.sessions) !== savedSnapshot : false;

  const fetchEvent = useCallback(async () => {
    const res = await fetch(`/api/events/${name}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Event not found");
    setEvent(data);
    setSavedSnapshot(JSON.stringify(data.sessions));
    setNewScores(new Array(data.teams.length).fill(0));
    setNewSessionName(`Round ${data.sessions.length + 1}`);
  }, [name]);

  useEffect(() => {
    setManagementPassword(readPassword(name));
  }, [name]);

  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const patch = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/events/${name}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, managementPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Update failed");
    writePassword(name, managementPassword);
    return data;
  };

  const addSession = async () => {
    if (!event) return;
    setMessage(undefined);
    setError(undefined);
    if (!newSessionName.trim()) {
      setError("Give this round a name.");
      return;
    }
    setSaving(true);
    try {
      await patch({
        action: "add-session",
        session: { name: newSessionName.trim(), scores: newScores },
      });
      await fetchEvent();
      setMessage("Round added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add the round");
    } finally {
      setSaving(false);
    }
  };

  const saveAll = async () => {
    if (!event) return;
    setMessage(undefined);
    setError(undefined);
    setSaving(true);
    try {
      await patch({
        action: "update-sessions",
        sessions: event.sessions,
      });
      await fetchEvent();
      setMessage("Scores saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save scores");
    } finally {
      setSaving(false);
    }
  };

  const liveTotals = useMemo(() => computeTotals(event), [event]);
  const viewEvent = { ...event, totals: liveTotals };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted">Scorekeeper</p>
          <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            {formatEventTitle(event.name)}
          </h1>
          {event.description ? <p className="max-w-2xl text-muted">{event.description}</p> : null}
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:items-end">
          <ExportActions event={viewEvent} publicPath={`/event/${name}`} />
          <Link href={`/event/${name}`} className="btn btn-ghost self-start sm:self-end">
            <Eye size={16} aria-hidden="true" />
            View public board
          </Link>
        </div>
      </div>

      {event.hasPassword ? (
        <section className="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <div className="grid flex-1 gap-2">
            <label htmlFor="manage-password" className="text-sm font-medium">
              Scorekeeper password
            </label>
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="manage-password"
                name="management-password"
                type="password"
                autoComplete="current-password"
                value={managementPassword}
                onChange={(e) => setManagementPassword(e.target.value)}
                className="field pl-9"
                placeholder="Required to save changes…"
              />
            </div>
          </div>
          <p className="text-xs text-muted sm:max-w-56">
            Remembered in this browser tab after the first successful save.
          </p>
        </section>
      ) : (
        <p className="text-sm text-muted">This event has no password. Anyone with this manage link can edit scores.</p>
      )}

      <section className="panel space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">Add a round</h2>
          <p className="text-sm text-muted">Name the round, enter each team’s points, then add it to the board.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="grid gap-2">
            <label htmlFor="round-name" className="text-sm font-medium">
              Round name
            </label>
            <input
              id="round-name"
              value={newSessionName}
              onChange={(e) => setNewSessionName(e.target.value)}
              className="field"
              placeholder="Round 1…"
            />
          </div>
          <button type="button" onClick={addSession} disabled={saving} className="btn btn-primary">
            <Plus size={16} aria-hidden="true" />
            {saving ? "Adding…" : "Add round"}
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {event.teams.map((team, index) => (
            <div key={team} className="grid gap-1">
              <label htmlFor={`new-score-${index}`} className="truncate text-xs font-medium text-muted">
                {team}
              </label>
              <input
                id={`new-score-${index}`}
                type="number"
                inputMode="numeric"
                value={newScores[index] ?? 0}
                onChange={(e) =>
                  setNewScores((current) => current.map((score, i) => (i === index ? parseScore(e.target.value) : score)))
                }
                className="field tabular-nums"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Scores</h2>
          <button type="button" onClick={saveAll} disabled={saving || !dirty} className="btn btn-teal">
            <Save size={16} aria-hidden="true" />
            {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
          </button>
        </div>
        <ScoreboardTable
          event={viewEvent}
          sortByRank={false}
          editable
          onScoreChange={(sessionIndex, teamIndex, value) => {
            setEvent((current) => {
              if (!current) return current;
              return {
                ...current,
                sessions: current.sessions.map((session, sIndex) =>
                  sIndex === sessionIndex
                    ? {
                        ...session,
                        scores: session.scores.map((score, tIndex) => (tIndex === teamIndex ? value : score)),
                      }
                    : session
                ),
              };
            });
          }}
        />
      </section>

      <div aria-live="polite" className="min-h-5 text-sm">
        {error ? <p className="text-red-700 dark:text-red-400">{error}</p> : null}
        {message && !error ? <p className="text-score">{message}</p> : null}
        {dirty && !error ? <p className="text-muted">You have unsaved score changes.</p> : null}
      </div>
    </div>
  );
}
