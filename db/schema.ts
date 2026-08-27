import { pgTable, serial, text, timestamp, index, uniqueIndex } from "drizzle-orm/pg-core";

/**
 * Readers who asked for the weekly dispatch.
 */
export const subscribers = pgTable(
  "subscribers",
  {
    id: serial().primaryKey(),
    email: text().notNull(),
    // Which module on the site the signup came from, e.g. "footer" or "article:the-long-line-coat".
    source: text().notNull().default("site"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [uniqueIndex("subscribers_email_key").on(table.email)],
);

/**
 * One row per reader recommendation of an article. Counts are read as aggregates
 * so the raw signal stays inspectable.
 */
export const recommendations = pgTable(
  "recommendations",
  {
    id: serial().primaryKey(),
    articleSlug: text("article_slug").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("recommendations_article_slug_idx").on(table.articleSlug)],
);

/**
 * One row per vote in a reader poll.
 */
export const pollVotes = pgTable(
  "poll_votes",
  {
    id: serial().primaryKey(),
    pollSlug: text("poll_slug").notNull(),
    optionKey: text("option_key").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("poll_votes_poll_slug_idx").on(table.pollSlug)],
);
