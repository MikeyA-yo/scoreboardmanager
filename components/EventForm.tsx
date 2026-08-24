"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { isValidSlug, slugify } from "@/lib/scoreboard";

export default function EventForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [protect, setProtect] = useState(true);
  const [managementPassword, setManagementPassword] = useState("");
  const [teams, setTeams] = useState<string[]>(["Team A", "Team B"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [fieldError, setFieldError] = useState<string | undefined>();

  const slug = useMemo(() => slugify(title), [title]);

  const updateTeam = (idx: number, value: string) => {
    setTeams((current) => current.map((team, index) => (index === idx ? value : team)));
  };
  const addTeam = () => {
    setTeams((current) => (current.length < 10 ? [...current, `Team ${current.length + 1}`] : current));
  };
  const removeTeam = (idx: number) => {
    setTeams((current) => current.filter((_, index) => index !== idx));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);
    setFieldError(undefined);

    if (!isValidSlug(slug)) {
      setFieldError("Use at least 2 letters or numbers. Spaces become dashes.");
      return;
    }
    if (protect && managementPassword.trim().length < 4) {
      setError("Use a password with at least 4 characters, or turn off protection.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: slug,
          description: description.trim(),
          managementPassword: protect ? managementPassword : "",
          teams: teams.map((team) => team.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create the event");
      window.location.href = `/event/${slug}/manage`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="panel w-full space-y-5 p-6 sm:p-8">
      <div className="grid gap-2">
        <label htmlFor="event-title" className="text-sm font-medium">
          Event name
        </label>
        <input
          id="event-title"
          name="event-title"
          required
          autoComplete="off"
          spellCheck={false}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="field"
          placeholder="Friday quiz night…"
        />
        <p className="text-xs text-muted">
          Public link: <span translate="no">/event/{slug || "your-event"}</span>
        </p>
        {fieldError ? <p className="text-sm text-red-700 dark:text-red-400">{fieldError}</p> : null}
      </div>

      <div className="grid gap-2">
        <label htmlFor="event-description" className="text-sm font-medium">
          Description <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="event-description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="field min-h-24"
          placeholder="Classroom heat, hackathon finals, or game night…"
        />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Scorekeeper password</legend>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={protect}
            onChange={(e) => setProtect(e.target.checked)}
          />
          <span>
            Require a password to add or edit scores. Anyone with the public link can still watch.
          </span>
        </label>
        {protect ? (
          <input
            id="management-password"
            name="management-password"
            type="password"
            autoComplete="new-password"
            value={managementPassword}
            onChange={(e) => setManagementPassword(e.target.value)}
            className="field"
            placeholder="At least 4 characters…"
          />
        ) : (
          <p className="text-xs text-muted">Anyone with the manage link will be able to change scores.</p>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="sr-only">Teams</legend>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium">Teams ({teams.length} of 10)</p>
          {teams.length < 10 ? (
            <button type="button" onClick={addTeam} className="btn btn-ghost px-2 py-1 text-sm">
              <Plus size={14} aria-hidden="true" /> Add team
            </button>
          ) : null}
        </div>
        <div className="space-y-2">
          {teams.map((team, index) => (
            <div key={index} className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`team-${index}`}>
                Team {index + 1}
              </label>
              <input
                id={`team-${index}`}
                required
                value={team}
                onChange={(e) => updateTeam(index, e.target.value)}
                className="field"
              />
              {teams.length > 2 ? (
                <button
                  type="button"
                  onClick={() => removeTeam(index)}
                  className="btn btn-ghost px-2 text-red-700 dark:text-red-400"
                  aria-label={`Remove ${team || `team ${index + 1}`}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </fieldset>

      <button type="submit" disabled={loading} className="btn btn-primary w-full sm:w-auto">
        {loading ? "Creating…" : "Create event"}
      </button>
      {error ? <p className="text-sm text-red-700 dark:text-red-400">{error}</p> : null}
    </form>
  );
}
