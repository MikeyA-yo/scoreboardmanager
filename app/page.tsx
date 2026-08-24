import type { Metadata } from "next";
import EventForm from "@/components/EventForm";
import { DemoScoreboard } from "@/components/DemoScoreboard";
import { JsonLd } from "@/components/JsonLd";
import { LandingFeatures } from "@/components/LandingFeatures";
import { OpenEventForm } from "@/components/OpenEventForm";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, getSiteUrl } from "@/lib/seo";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function Home() {
  const siteUrl = getSiteUrl();

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-16 px-4 py-10 sm:px-6 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: SITE_NAME,
          url: siteUrl,
          description: SITE_DESCRIPTION,
          applicationCategory: "SportsApplication",
          operatingSystem: "Any",
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
          },
          featureList: [
            "Live ranked scoreboard",
            "Public standings link",
            "Round-by-round scoring",
            "PDF export",
            "PowerPoint export",
          ],
        }}
      />
      <header className="mx-auto max-w-3xl space-y-5 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">Live event scoring</p>
        <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-6xl">
          Run the board. Share the standings.
        </h1>
        <p className="text-pretty text-lg leading-relaxed text-muted">
          A free live scoreboard for tournaments, classrooms, quiz nights, and hackathons. Add teams, enter round scores, and share one public link. Rankings update as you score, and you can download the board as PDF or PowerPoint.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="#create" className="btn btn-primary">
            Create an event <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a href="#how-it-works" className="btn btn-secondary">
            How it works
          </a>
        </div>
      </header>

      <section id="create" className="scroll-mt-28 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight">Create an event</h2>
          <p className="max-w-xl text-sm text-muted">
            Name the event, add teams, and optionally lock editing. You’ll land on the scorekeeper page next.
          </p>
          <EventForm />
        </div>
        <div className="space-y-4 lg:pt-16">
          <OpenEventForm />
          <div className="panel space-y-3 p-5 text-sm text-muted">
            <p className="font-semibold text-foreground">Two links, one job</p>
            <p>
              <code className="rounded bg-background px-1.5 py-0.5 text-xs" translate="no">
                /event/your-event
              </code>{" "}
              is the public board.{" "}
              <code className="rounded bg-background px-1.5 py-0.5 text-xs" translate="no">
                /event/your-event/manage
              </code>{" "}
              is where you add rounds and points.
            </p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-28 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            No account. Create, score, share.
          </p>
        </div>
        <ol className="grid gap-4 sm:grid-cols-3">
          {[
            { step: "1", title: "Create", body: "Pick a name, list 2–10 teams, and set a scorekeeper password if you want one." },
            { step: "2", title: "Score", body: "Add a round, enter points, save. Totals and ranks update on their own." },
            { step: "3", title: "Share or export", body: "Send the public link, or download a PDF / PowerPoint of the current standings." },
          ].map(({ step, title, body }) => (
            <li key={step} className="panel flex flex-col gap-3 p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background">
                {step}
              </span>
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-6">
        <DemoScoreboard />
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight">What you get</h2>
        <LandingFeatures />
      </section>

      <footer className="border-t border-line pb-8 pt-6 text-center text-xs text-muted">
        Built for tournaments, classrooms, hackathons, quiz nights, and anything scored by rounds.
      </footer>
    </div>
  );
}
