export const SITE_NAME = "Scoreboard";
export const SITE_TITLE = "Scoreboard: Live Event Rankings";
export const SITE_DESCRIPTION =
  "Create a live scoreboard for tournaments, classrooms, quiz nights, and hackathons. Rank teams in real time, share a public link, and download PDF or PowerPoint.";

export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (explicit) return explicit;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function eventMetaDescription(input: {
  title: string;
  description?: string;
  teams: number;
  rounds: number;
}) {
  const custom = input.description?.trim();
  if (custom) return custom.length > 160 ? `${custom.slice(0, 157).trimEnd()}…` : custom;
  return `Live scoreboard for ${input.title}. ${input.teams} teams, ${input.rounds} rounds. Rankings update as scores come in.`;
}
