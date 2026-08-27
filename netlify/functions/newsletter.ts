import type { Config } from "@netlify/functions";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { subscribers } from "../../db/schema.js";
import { fail, isEmail, isSlug, ok, readJson } from "../lib/http.js";

export default async (req: Request) => {
  if (req.method !== "POST") return fail("Method not allowed", 405);

  const body = await readJson(req);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const rawSource = typeof body.source === "string" ? body.source : "site";
  const source = isSlug(rawSource) ? rawSource : "site";

  if (!isEmail(email)) {
    return fail("That address does not look right. Check it and try again.", 422);
  }

  try {
    const inserted = await db
      .insert(subscribers)
      .values({ email, source })
      .onConflictDoNothing({ target: subscribers.email })
      .returning({ id: subscribers.id });

    // No returned row means the address was already on the list.
    if (inserted.length === 0) {
      const [existing] = await db
        .select({ id: subscribers.id })
        .from(subscribers)
        .where(eq(subscribers.email, email))
        .limit(1);
      return ok({ status: existing ? "already-subscribed" : "subscribed" });
    }

    return ok({ status: "subscribed" }, 201);
  } catch (error) {
    console.error("newsletter signup failed", error);
    return fail("We could not save that just now. Try again in a moment.", 500);
  }
};

export const config: Config = {
  path: "/api/newsletter",
};
