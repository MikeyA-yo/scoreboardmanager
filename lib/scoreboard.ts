import { PublicEventDTO, RankedTeam } from "@/types/models";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function isValidSlug(value: string): boolean {
  return SLUG_PATTERN.test(value) && value.length >= 2 && value.length <= 48;
}

export function formatEventTitle(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatUpdatedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "just now";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function downloadFileName(name: string, extension: "pdf" | "pptx"): string {
  return `${slugify(name) || "scoreboard"}-scoreboard.${extension}`;
}

export function leadingTotal(rows: RankedTeam[]): number {
  return rows.reduce((max, row) => (row.total > max ? row.total : max), 0);
}

export function parseScore(value: string): number {
  if (value.trim() === "") return 0;
  const next = Number(value);
  return Number.isFinite(next) ? next : 0;
}

export type ExportEvent = Pick<
  PublicEventDTO,
  "name" | "description" | "teams" | "sessions" | "totals" | "updatedAt"
>;
