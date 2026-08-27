import { sections, site } from "../content/site.mjs";

export function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function longDate(iso) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function shortDate(iso) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

export function sectionName(slug) {
  const found = sections.find((s) => s.slug === slug);
  return found ? found.name : slug;
}

export function plate(n, { className = "", folio = "", ratio = "" } = {}) {
  const style = ratio ? ` style="aspect-ratio:${ratio}"` : "";
  return `<div class="plate ${className}" data-plate="${n}"${style} role="presentation">${
    folio ? `<span class="plate__folio">${esc(folio)}</span>` : ""
  }</div>`;
}

/* Line-art marks, drawn by hand rather than borrowed from an icon set. */
export const marks = {
  dressForm: `<svg class="figure-mark" viewBox="0 0 120 200" aria-hidden="true"><path d="M52 14h16M60 14v18"/><path d="M60 32c-13 0-19 12-22 27-3 15-8 26-8 34 0 12 12 17 30 17s30-5 30-17c0-8-5-19-8-34C79 44 73 32 60 32Z"/><path d="M32 96h56"/><path d="M60 32v78"/><path d="M46 110v46M74 110v46"/><path d="M46 156h28"/><path d="M60 156v30"/><path d="M44 188h32"/></svg>`,
  hanger: `<svg class="figure-mark" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 14a9 9 0 0 1 9 9c0 6-9 6-9 13"/><path d="M60 36 14 74a5 5 0 0 0 3 9h86a5 5 0 0 0 3-9L60 36Z"/><path d="M28 83h64"/></svg>`,
  thread: `<svg class="figure-mark" viewBox="0 0 120 160" aria-hidden="true"><path d="M60 8v96"/><path d="M55 14h10M55 22h10"/><circle cx="60" cy="112" r="8"/><path d="M60 120c-22 6-34 18-34 28 0 6 6 4 8-2 5-16 26-20 26-20"/><path d="M84 138c8 4 14 10 14 16"/></svg>`,
};

function navHtml(current) {
  const links = sections
    .map(
      (s) =>
        `<a href="/${s.slug}/"${current === s.slug ? ' aria-current="page"' : ""}>${esc(s.name)}</a>`
    )
    .join("");
  return `<nav class="sections" aria-label="Sections">
      <div class="shell sections__inner">
        <a class="sections__home" href="/" aria-label="${esc(site.name)}, home">${esc(site.name)}</a>
        ${links}
        <a href="/about/"${current === "about" ? ' aria-current="page"' : ""}>About</a>
      </div>
    </nav>`;
}

function tickerHtml() {
  const group = `<div class="ticker__group">${site.ticker
    .map((line) => `<span>${esc(line)}</span>`)
    .join("")}</div>`;
  return `<div class="ticker" aria-hidden="true"><div class="ticker__track">${group}${group}</div></div>`;
}

function fullMasthead() {
  return `<header class="masthead">
      <div class="shell">
        <div class="masthead__meta">
          <span class="label">${esc(site.issue)} — ${esc(site.city)}</span>
          <span class="label">Independent since ${site.founded}</span>
        </div>
        <hr class="rule rule--heavy">
        <h1 class="wordmark lift"><a href="/">The <em>Seam</em></a></h1>
        <div class="masthead__tagline">
          <span class="label label--signal">${esc(site.tagline)}</span>
          <hr class="rule">
          <span class="label">Cut · Cloth · Labour · Resale</span>
        </div>
      </div>
    </header>`;
}

function dispatchHtml(source) {
  return `<section class="slab" id="dispatch">
      <div class="shell slab__grid">
        <div>
          <span class="label">The weekly dispatch</span>
          <h2>One letter a week. No product placement.</h2>
        </div>
        <div>
          <p style="margin:0;max-width:34rem;color:rgba(239,234,224,.78)">Reporting from mills, workrooms, returns warehouses and the occasional front row — plus the one thing worth buying and the three worth ignoring. Sent Thursdays.</p>
          <form class="dispatch__form" data-newsletter="${esc(source)}" novalidate>
            <label class="field">
              <span class="label" style="display:block;margin-bottom:.2rem">Email address</span>
              <input type="email" name="email" required autocomplete="email" placeholder="you@somewhere.com" aria-describedby="dispatch-note-${esc(source)}">
            </label>
            <button class="btn" type="submit">Subscribe</button>
            <p class="form-note" id="dispatch-note-${esc(source)}" data-note data-state="idle" role="status" aria-live="polite">We keep your address and nothing else. Unsubscribe in one click.</p>
          </form>
        </div>
      </div>
    </section>`;
}

function footerHtml() {
  return `<footer class="site">
      <div class="shell">
        <div class="footer__grid">
          <div>
            <p class="footer__wordmark">The <em>Seam</em></p>
            <p class="label">${esc(site.tagline)}</p>
            <p style="max-width:26rem;color:var(--ink-soft);font-size:.95rem">${esc(site.standfirst)}</p>
          </div>
          <div>
            <span class="label">Sections</span>
            <ul class="footer__links">
              ${sections.map((s) => `<li><a href="/${s.slug}/">${esc(s.name)}</a></li>`).join("")}
            </ul>
          </div>
          <div>
            <span class="label">The paper</span>
            <ul class="footer__links">
              <li><a href="/about/">About &amp; masthead</a></li>
              <li><a href="/about/#ethics">Editorial ethics</a></li>
              <li><a href="/#dispatch">The weekly dispatch</a></li>
              <li><a href="/#poll">Reader poll</a></li>
            </ul>
          </div>
        </div>
        <div class="footer__base">
          <span class="label">© ${new Date().getUTCFullYear()} ${esc(site.name)} — ${esc(site.city)}</span>
          <span class="label">Set in Bodoni Moda, Karla and IBM Plex Mono</span>
        </div>
      </div>
    </footer>`;
}

export function page({
  title,
  description,
  body,
  current = "",
  masthead = "compact",
  canonical = "/",
  jsonLd = null,
  dispatchSource = "footer",
  showDispatch = true,
  ogType = "website",
}) {
  const fullTitle = current === "" && masthead === "full" ? `${site.name} — ${site.tagline}` : `${title} — ${site.name}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(site.url + canonical)}">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(site.url + canonical)}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#17140f">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900&family=Karla:ital,wght@0,300..700;1,300..600&family=IBM+Plex+Mono:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/assets/site.css">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${tickerHtml()}
${masthead === "full" ? fullMasthead() : ""}
${navHtml(current)}
<main id="main">
${body}
${showDispatch ? dispatchHtml(dispatchSource) : ""}
</main>
${footerHtml()}
<script src="/assets/site.js" defer></script>
</body>
</html>
`;
}
