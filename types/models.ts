export interface UserDoc {
  _id?: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export interface SessionScore {
  name: string; // session name
  scores: number[]; // index matches teams array
  createdAt: Date;
  updatedAt: Date;
}

export interface EventDoc {
  _id?: string;
  name: string; // unique slug
  description?: string;
  creatorId: string; // user _id
  managementPasswordHash?: string; // alternative access
  teams: string[]; // 2..10
  sessions: SessionScore[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionView {
  name: string;
  scores: number[];
}

export interface PublicEventDTO {
  name: string;
  description?: string;
  teams: string[];
  sessions: SessionView[];
  totals: number[];
  updatedAt: string;
  hasPassword?: boolean;
}

export interface RankedTeam {
  teamIndex: number;
  team: string;
  total: number;
  rank: number;
  scores: number[];
}

export function computeTotals(event: { teams: string[]; sessions: { scores: number[] }[] }): number[] {
  const totals = new Array(event.teams.length).fill(0);
  for (const session of event.sessions) {
    session.scores.forEach((value, index) => {
      totals[index] += Number(value) || 0;
    });
  }
  return totals;
}

export function rankTeams(event: PublicEventDTO): RankedTeam[] {
  const order = event.teams.map((_, index) => index).toSorted((a, b) => {
    const totalDelta = event.totals[b] - event.totals[a];
    return totalDelta !== 0 ? totalDelta : a - b;
  });

  const ranked: RankedTeam[] = [];
  for (let position = 0; position < order.length; position++) {
    const teamIndex = order[position];
    const previous = ranked[position - 1];
    const total = event.totals[teamIndex] ?? 0;
    ranked.push({
      teamIndex,
      team: event.teams[teamIndex],
      total,
      rank: previous && previous.total === total ? previous.rank : position + 1,
      scores: event.sessions.map((session) => session.scores[teamIndex] ?? 0),
    });
  }
  return ranked;
}
