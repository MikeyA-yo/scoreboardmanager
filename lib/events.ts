import { cache } from "react";
import { getDb } from "@/lib/mongodb";
import { EventDoc } from "@/types/models";

export const getEventByName = cache(async (name: string) => {
  const db = await getDb();
  return db.collection<EventDoc>("events").findOne({ name });
});
