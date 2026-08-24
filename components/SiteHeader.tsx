import Link from "next/link";
import { Trophy } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal text-white">
            <Trophy size={16} aria-hidden="true" />
          </span>
          <span>Scoreboard</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/#how-it-works" className="btn btn-ghost hidden sm:inline-flex">
            How it works
          </Link>
          <Link href="/#create" className="btn btn-primary">
            Create event
          </Link>
        </nav>
      </div>
    </header>
  );
}
