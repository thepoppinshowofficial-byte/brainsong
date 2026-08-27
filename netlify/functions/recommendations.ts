import type { Config } from "@netlify/functions";
import { count, eq, inArray } from "drizzle-orm";
import { db } from "../../db/index.js";
import { recommendations } from "../../db/schema.js";
import { fail, isSlug, ok, readJson } from "../lib/http.js";

/** GET /api/recommendations?slugs=a,b  ->  { counts: { a: 12, b: 3 } } */
async function tally(slugs: string[]) {
  if (slugs.length === 0) return {};
  const rows = await db
    .select({ slug: recommendations.articleSlug, total: count() })
    .from(recommendations)
    .where(inArray(recommendations.articleSlug, slugs))
    .groupBy(recommendations.articleSlug);

  const counts: Record<string, number> = {};
  for (const slug of slugs) counts[slug] = 0;
  for (const row of rows) counts[row.slug] = Number(row.total);
  return counts;
}

export default async (req: Request) => {
  const url = new URL(req.url);

  if (req.method === "GET") {
    const slugs = (url.searchParams.get("slugs") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(isSlug)
      .slice(0, 40);
    try {
      return ok({ counts: await tally(slugs) });
    } catch (error) {
      console.error("recommendation tally failed", error);
      return fail("Counts are unavailable.", 500);
    }
  }

  if (req.method === "POST") {
    const body = await readJson(req);
    const slug = body.slug;
    if (!isSlug(slug)) return fail("Unknown article.", 422);

    try {
      await db.insert(recommendations).values({ articleSlug: slug });
      const [row] = await db
        .select({ total: count() })
        .from(recommendations)
        .where(eq(recommendations.articleSlug, slug));
      return ok({ slug, total: Number(row?.total ?? 1) }, 201);
    } catch (error) {
      console.error("recommendation failed", error);
      return fail("We could not record that just now.", 500);
    }
  }

  return fail("Method not allowed", 405);
};

export const config: Config = {
  path: "/api/recommendations",
};
