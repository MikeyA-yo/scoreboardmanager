"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/scoreboard";

export function OpenEventForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const slug = slugify(value);

  return (
    <form
      className="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (!slug) return;
        router.push(`/event/${slug}`);
      }}
    >
      <div className="grid flex-1 gap-2">
        <label htmlFor="open-event" className="text-sm font-medium">
          Already have an event?
        </label>
        <input
          id="open-event"
          name="open-event"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="field"
          placeholder="friday-quiz-night…"
        />
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn btn-secondary" disabled={!slug}>
          View board
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!slug}
          onClick={() => router.push(`/event/${slug}/manage`)}
        >
          Manage
        </button>
      </div>
    </form>
  );
}
