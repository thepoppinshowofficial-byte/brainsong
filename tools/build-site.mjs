/**
 * Renders The Seam to static HTML in dist/.
 * Content lives in src/content, markup in src/templates. There is no framework:
 * every page ships as a plain document, and the API functions only enhance it.
 */
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { articles, sortedArticles } from "../src/content/articles.mjs";
import { sections, site } from "../src/content/site.mjs";
import {
  aboutPage,
  articlePage,
  homePage,
  notFoundPage,
  sectionPage,
} from "../src/templates/pages.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#17140f"/>
  <path d="M6 22c4-9 16-9 20 0" fill="none" stroke="#efeae0" stroke-width="2"/>
  <path d="M6 12h4M13 12h6M22 12h4" stroke="#be3e27" stroke-width="2"/>
</svg>
`;

async function emit(path, html) {
  const target = join(dist, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html, "utf8");
  return path;
}

function sitemap(routes) {
  const urls = routes
    .map(
      (route) =>
        `  <url><loc>${site.url}${route.loc}</loc>${
          route.lastmod ? `<lastmod>${route.lastmod}</lastmod>` : ""
        }<changefreq>${route.freq}</changefreq></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function build() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const written = [];
  const routes = [{ loc: "/", freq: "daily" }];

  written.push(await emit("index.html", homePage()));
  written.push(await emit("404.html", notFoundPage()));
  written.push(await emit("about/index.html", aboutPage()));
  routes.push({ loc: "/about/", freq: "monthly" });

  for (const section of sections) {
    written.push(await emit(`${section.slug}/index.html`, sectionPage(section)));
    routes.push({ loc: `/${section.slug}/`, freq: "weekly" });
  }

  for (const article of sortedArticles()) {
    written.push(await emit(`${article.slug}/index.html`, articlePage(article)));
    routes.push({ loc: `/${article.slug}/`, freq: "monthly", lastmod: article.date });
  }

  await cp(join(root, "src", "assets"), join(dist, "assets"), { recursive: true });
  await writeFile(join(dist, "assets", "favicon.svg"), FAVICON, "utf8");

  await writeFile(join(dist, "sitemap.xml"), sitemap(routes), "utf8");
  await writeFile(
    join(dist, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
    "utf8"
  );

  console.log(
    `The Seam — built ${written.length} pages (${articles.length} articles, ${sections.length} sections) into dist/`
  );
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
