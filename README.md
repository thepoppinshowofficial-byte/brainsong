# The Seam

An independent fashion journal — reporting on cut, cloth, labour and resale rather than
seating charts. Static-rendered editorial pages with a thin layer of live, database-backed
reader features.

## How it fits together

```
src/content/       Editorial source of truth (articles, sections, masthead, reader poll)
src/templates/     Markup — layout chrome plus one renderer per page type
src/assets/        site.css (design system) and site.js (progressive enhancement)
tools/build-site.mjs   Renders everything to dist/ — this is the build command
db/                Drizzle schema and client for Netlify Database
netlify/functions/ API routes: /api/newsletter, /api/recommendations, /api/poll
netlify/database/migrations/   Applied automatically by Netlify at deploy time
```

Pages are plain HTML documents. Nothing in the reading experience depends on JavaScript
or on a network round trip — `site.js` only adds scroll reveals and the three reader
features below, each of which fails quietly if the API is unreachable.

## Adding an article

1. Append an entry to the array in `src/content/articles.mjs`.
2. Give it a `section` matching a slug in `src/content/site.mjs` and a `plate` from 1–9
   (the plate number selects one of the procedural cover artworks defined in `site.css`).
3. Body content is a list of blocks: `p`, `h2`, `q` (pull quote), `ul`, `note`.

The article page, its section index, the home page index, the sitemap and the JSON-LD are
all derived from that one entry.

## Reader features

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/newsletter` | POST | Store a dispatch subscriber. Duplicate addresses are idempotent. |
| `/api/recommendations` | GET / POST | Read or increment per-article recommendation counts. |
| `/api/poll` | GET / POST | Read results or record a vote in the reader poll. |

Poll options live in `src/content/poll.json`, which is read by both the page template and
the function so the two cannot drift apart.

## Local development

```bash
npm install
netlify dev --port 8889
```

The database branch is created on first deploy, so the three API routes return a graceful
error locally until then — the pages themselves render fully.

## Changing the schema

Edit `db/schema.ts`, then:

```bash
npx drizzle-kit generate --name <describe_the_change>
```

Never apply migrations by hand. Netlify runs them during the deploy.
