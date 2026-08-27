import type { Config } from "@netlify/functions";
import { count, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { pollVotes } from "../../db/schema.js";
import { fail, ok, readJson } from "../lib/http.js";
import poll from "../../src/content/poll.json" with { type: "json" };

const OPTION_KEYS = new Set(poll.options.map((option) => option.key));

async function tally() {
  const rows = await db
    .select({ optionKey: pollVotes.optionKey, total: count() })
    .from(pollVotes)
    .where(eq(pollVotes.pollSlug, poll.slug))
    .groupBy(pollVotes.optionKey);

  const counts: Record<string, number> = {};
  for (const option of poll.options) counts[option.key] = 0;
  for (const row of rows) {
    if (OPTION_KEYS.has(row.optionKey)) counts[row.optionKey] = Number(row.total);
  }
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return { slug: poll.slug, counts, total };
}

export default async (req: Request) => {
  if (req.method === "GET") {
    try {
      return ok(await tally());
    } catch (error) {
      console.error("poll tally failed", error);
      return fail("Results are unavailable.", 500);
    }
  }

  if (req.method === "POST") {
    const body = await readJson(req);
    const optionKey = typeof body.option === "string" ? body.option : "";
    if (!OPTION_KEYS.has(optionKey)) return fail("That is not one of the options.", 422);

    try {
      await db.insert(pollVotes).values({ pollSlug: poll.slug, optionKey });
      return ok(await tally(), 201);
    } catch (error) {
      console.error("poll vote failed", error);
      return fail("We could not record your vote just now.", 500);
    }
  }

  return fail("Method not allowed", 405);
};

export const config: Config = {
  path: "/api/poll",
};
