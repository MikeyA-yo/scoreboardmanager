"use client";

import { computeTotals } from "@/types/models";
import { ExportActions } from "@/components/ExportActions";
import { Podium, ScoreboardTable } from "@/components/ScoreboardTable";

const sessions = [
  { name: "Round 1", scores: [12, 10, 8, 9] },
  { name: "Round 2", scores: [15, 11, 14, 7] },
  { name: "Lightning", scores: [8, 12, 6, 10] },
];

const demo = {
  name: "friday-quiz-night",
  description: "Sample classroom heat",
  teams: ["Northside", "Riverside", "Atlas", "Harbor"],
  sessions,
  totals: computeTotals({ teams: ["Northside", "Riverside", "Atlas", "Harbor"], sessions }),
  updatedAt: "2026-08-24T18:30:00.000Z",
};

export function DemoScoreboard() {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">A board looks like this</h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Ranked, totaled, and ready to hand out. Try the PDF or PowerPoint download on this sample.
          </p>
        </div>
        <ExportActions event={demo} publicPath="/event/friday-quiz-night" showCopy={false} />
      </div>
      <Podium event={demo} />
      <ScoreboardTable event={demo} />
    </div>
  );
}
