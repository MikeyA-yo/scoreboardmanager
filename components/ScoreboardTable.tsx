import { PublicEventDTO, rankTeams } from "@/types/models";
import { leadingTotal, parseScore } from "@/lib/scoreboard";

function RankBadge({ rank }: { rank: number }) {
  const tone =
    rank === 1 ? "bg-gold text-[#1a1406]" : rank === 2 ? "bg-silver text-[#16130f]" : rank === 3 ? "bg-bronze text-white" : "bg-line text-foreground";
  const label = rank === 1 ? "1st" : rank === 2 ? "2nd" : rank === 3 ? "3rd" : String(rank);

  return (
    <span className={`inline-flex min-w-10 items-center justify-center rounded-full px-2 py-1 text-xs font-bold ${tone}`}>
      {label}
    </span>
  );
}

export function ScoreboardTable({
  event,
  sortByRank = true,
  editable = false,
  onScoreChange,
}: {
  event: PublicEventDTO;
  sortByRank?: boolean;
  editable?: boolean;
  onScoreChange?: (sessionIndex: number, teamIndex: number, value: number) => void;
}) {
  const ranked = rankTeams(event);
  const maxTotal = leadingTotal(ranked);
  const rows = sortByRank
    ? ranked
    : event.teams.map((_, teamIndex) => ranked.find((row) => row.teamIndex === teamIndex)!);

  if (event.sessions.length === 0) {
    return (
      <div className="panel px-6 py-12 text-center">
        <p className="text-lg font-semibold">No rounds yet</p>
        <p className="mt-2 text-sm text-muted">Scores will show here as soon as the first round is added.</p>
      </div>
    );
  }

  return (
    <div className="scoreboard-wrap">
      <table className="scoreboard">
        <caption className="sr-only">
          {event.name} standings by total score
        </caption>
        <thead>
          <tr>
            <th scope="col" className="col-rank">Rank</th>
            <th scope="col" className="col-team">Team</th>
            <th scope="col" className="col-total">Total</th>
            {event.sessions.map((session, index) => (
              <th key={`${session.name}-${index}`} scope="col" className="col-score">
                {session.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const barWidth = maxTotal > 0 ? Math.max(8, (row.total / maxTotal) * 100) : 0;
            return (
              <tr key={row.teamIndex} className={row.rank === 1 ? "is-leader" : undefined}>
                <td className="col-rank">
                  <RankBadge rank={row.rank} />
                </td>
                <th scope="row" className="col-team text-left font-semibold">
                  {row.team}
                </th>
                <td className="col-total">
                  <div className="flex flex-col items-end gap-1">
                    <span>{row.total}</span>
                    <span className="block h-1.5 w-24 overflow-hidden rounded-full bg-line/80" aria-hidden="true">
                      <span
                        className="block h-full rounded-full bg-accent"
                        style={{ width: `${barWidth}%` }}
                      />
                    </span>
                  </div>
                </td>
                {event.sessions.map((session, sessionIndex) => (
                  <td key={`${row.teamIndex}-${sessionIndex}`} className="col-score">
                    {editable ? (
                      <input
                        className="score-input"
                        type="number"
                        inputMode="numeric"
                        aria-label={`${row.team} score for ${session.name}`}
                        value={session.scores[row.teamIndex] ?? 0}
                        onChange={(e) => onScoreChange?.(sessionIndex, row.teamIndex, parseScore(e.target.value))}
                      />
                    ) : (
                      session.scores[row.teamIndex] ?? 0
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Podium({ event }: { event: PublicEventDTO }) {
  if (event.sessions.length === 0) return null;
  const ranked = rankTeams(event);
  const places = [
    { place: "1st", row: ranked.find((row) => row.rank === 1), className: "ring-2 ring-gold/70 sm:col-start-2 sm:pt-4 sm:pb-8" },
    { place: "2nd", row: ranked.find((row) => row.rank === 2), className: "sm:col-start-1 sm:row-start-1 sm:pt-8 sm:pb-5" },
    { place: "3rd", row: ranked.find((row) => row.rank === 3), className: "sm:col-start-3 sm:row-start-1 sm:pt-8 sm:pb-5" },
  ];

  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {places.map(({ place, row, className }) => (
        <li key={place} className={`panel px-5 py-5 ${className}`}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">{place}</p>
          <p className="mt-2 truncate text-xl font-semibold">{row?.team ?? "—"}</p>
          <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-score">{row?.total ?? 0}</p>
        </li>
      ))}
    </ol>
  );
}
