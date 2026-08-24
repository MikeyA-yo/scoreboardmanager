import { NextRequest } from "next/server";
import { getDb } from "@/lib/mongodb";
import { EventDoc, computeTotals } from "@/types/models";
import bcrypt from "bcryptjs";

function toPublicEvent(event: EventDoc) {
  return {
    name: event.name,
    description: event.description,
    teams: event.teams,
    sessions: event.sessions.map((session) => ({ name: session.name, scores: session.scores })),
    totals: computeTotals(event),
    updatedAt: event.updatedAt,
    hasPassword: Boolean(event.managementPasswordHash),
  };
}

async function authorize(event: EventDoc, managementPassword?: string) {
  if (!event.managementPasswordHash) return true;
  if (!managementPassword) return false;
  return bcrypt.compare(managementPassword, event.managementPasswordHash);
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  try {
    const db = await getDb();
    const event = await db.collection<EventDoc>("events").findOne({ name });
    if (!event) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(toPublicEvent(event));
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Server error";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  try {
    const body = await req.json();
    const { action, managementPassword, session, sessions } = body as {
      action: "add-session" | "update-session" | "update-sessions";
      managementPassword?: string;
      session?: { name: string; scores: number[]; index?: number };
      sessions?: { name: string; scores: number[] }[];
    };
    if (!action) return Response.json({ error: "Action required" }, { status: 400 });

    const db = await getDb();
    const event = await db.collection<EventDoc>("events").findOne({ name });
    if (!event) return Response.json({ error: "Not found" }, { status: 404 });

    if (!(await authorize(event, managementPassword))) {
      return Response.json(
        { error: event.managementPasswordHash ? "Wrong password. Check it and try again." : "Unauthorized" },
        { status: 401 }
      );
    }

    if (action === "add-session") {
      if (!session || !session.name?.trim() || !Array.isArray(session.scores) || session.scores.length !== event.teams.length) {
        return Response.json({ error: "Enter a round name and a score for every team." }, { status: 400 });
      }
      const now = new Date();
      event.sessions.push({
        name: session.name.trim(),
        scores: session.scores.map((value) => Number(value) || 0),
        createdAt: now,
        updatedAt: now,
      });
    } else if (action === "update-session") {
      if (session?.index === undefined || session.index < 0 || session.index >= event.sessions.length) {
        return Response.json({ error: "Invalid round" }, { status: 400 });
      }
      if (!Array.isArray(session.scores) || session.scores.length !== event.teams.length) {
        return Response.json({ error: "Scores length mismatch" }, { status: 400 });
      }
      const existing = event.sessions[session.index];
      existing.scores = session.scores.map((value) => Number(value) || 0);
      if (session.name?.trim()) existing.name = session.name.trim();
      existing.updatedAt = new Date();
    } else if (action === "update-sessions") {
      if (!Array.isArray(sessions) || sessions.length !== event.sessions.length) {
        return Response.json({ error: "Invalid rounds payload" }, { status: 400 });
      }
      for (let index = 0; index < sessions.length; index++) {
        const next = sessions[index];
        if (!Array.isArray(next.scores) || next.scores.length !== event.teams.length) {
          return Response.json({ error: "Scores length mismatch" }, { status: 400 });
        }
        event.sessions[index].scores = next.scores.map((value) => Number(value) || 0);
        if (next.name?.trim()) event.sessions[index].name = next.name.trim();
        event.sessions[index].updatedAt = new Date();
      }
    } else {
      return Response.json({ error: "Unknown action" }, { status: 400 });
    }

    event.updatedAt = new Date();
    await db.collection<EventDoc>("events").updateOne(
      { _id: event._id },
      { $set: { sessions: event.sessions, updatedAt: event.updatedAt } }
    );
    return Response.json({ ok: true, totals: computeTotals(event), updatedAt: event.updatedAt });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Server error";
    return Response.json({ error: message }, { status: 500 });
  }
}
