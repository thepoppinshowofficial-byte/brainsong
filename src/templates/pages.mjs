import { articles, sortedArticles } from "../content/articles.mjs";
import poll from "../content/poll.json" with { type: "json" };
import { sections, site, staff } from "../content/site.mjs";
import { esc, longDate, marks, page, plate, sectionName, shortDate } from "./layout.mjs";

function bylineHtml(article) {
  return `<div class="byline">
      <strong>${esc(article.author)}</strong>
      <span class="dot"></span>
      <span class="label">${esc(longDate(article.date))}</span>
      <span class="dot"></span>
      <span class="label">${article.read} min read</span>
    </div>`;
}

function entryHtml(article, index) {
  return `<article class="entry reveal">
      <span class="entry__no">${String(index).padStart(2, "0")}</span>
      <div>
        <span class="label label--signal">${esc(sectionName(article.section))}</span>
        <h3 class="entry__title"><a href="/${esc(article.slug)}/">${esc(article.title)}</a></h3>
        <p class="entry__excerpt">${esc(article.excerpt)}</p>
        <div class="byline" style="margin-top:.8rem">
          <strong>${esc(article.author)}</strong>
          <span class="dot"></span>
          <span class="label">${esc(shortDate(article.date))}</span>
        </div>
      </div>
      <div class="entry__aside">
        <span class="label">${article.read} min</span>
        <a href="/${esc(article.slug)}/" aria-hidden="true" tabindex="-1">${plate(article.plate, {
          className: "entry__plate",
        })}</a>
      </div>
    </article>`;
}

function cardHtml(article) {
  return `<a class="card reveal" href="/${esc(article.slug)}/">
      ${plate(article.plate, { className: "card__plate", folio: sectionName(article.section) })}
      <span class="label label--signal">${esc(sectionName(article.section))}</span>
      <h3 class="card__title">${esc(article.title)}</h3>
      <p>${esc(article.excerpt)}</p>
      <div class="card__meta">
        <span class="label">${esc(article.author)} — ${esc(shortDate(article.date))}</span>
      </div>
    </a>`;
}

function pollHtml() {
  const options = poll.options
    .map(
      (option) => `<button class="poll__option" type="button" data-option="${esc(option.key)}">
        <span class="poll__fill" style="--pct:0%"></span>
        <span class="poll__label">${esc(option.label)}</span>
        <span class="poll__pct">0.0%</span>
      </button>`
    )
    .join("");

  return `<section class="slab" id="poll" style="background:var(--ink)">
      <div class="shell slab__grid">
        <div>
          <span class="label">Reader poll</span>
          <h2>${esc(poll.question)}</h2>
          <p style="margin:1rem 0 0;color:rgba(239,234,224,.7);max-width:30rem">${esc(poll.note)}</p>
        </div>
        <div class="poll is-loading" data-poll="${esc(poll.slug)}">
          <div class="poll__options">${options}</div>
          <p class="poll__status" data-poll-status role="status" aria-live="polite">Loading results…</p>
        </div>
      </div>
    </section>`;
}

export function homePage() {
  const all = sortedArticles();
  const lead = all[0];
  const featured = all.filter((a) => a.featured && a.slug !== lead.slug);
  const strip = featured.concat(all.filter((a) => !a.featured)).slice(0, 4);
  const index = all.filter((a) => a.slug !== lead.slug);

  const body = `
  <section class="lead">
    <div class="shell lead__grid">
      ${plate(lead.plate, { className: "lead__plate lift", folio: `Plate ${lead.plate} — ${sectionName(lead.section)}` })}
      <div class="lead__text lift" style="animation-delay:.12s">
        <span class="label label--signal">${esc(sectionName(lead.section))} — Lead story</span>
        <h2 class="lead__title"><a href="/${esc(lead.slug)}/">${esc(lead.title)}</a></h2>
        <p class="lead__dek">${esc(lead.dek)}</p>
        ${bylineHtml(lead)}
      </div>
    </div>
  </section>

  <section class="index">
    <div class="shell">
      <div class="section-bar">
        <h2>The Index</h2>
        <span class="label">Everything in ${esc(site.issue)}</span>
      </div>
      <div class="entries">
        ${index.map((article, i) => entryHtml(article, i + 2)).join("")}
      </div>
    </div>
  </section>

  <section class="strip">
    <div class="shell">
      <div class="section-bar">
        <h2>Worth the detour</h2>
        <span class="label">Scroll →</span>
      </div>
      <div class="strip__rail">
        ${strip.map(cardHtml).join("")}
      </div>
    </div>
  </section>

  ${pollHtml()}
  `;

  return page({
    title: site.name,
    description: site.standfirst,
    body,
    masthead: "full",
    canonical: "/",
    dispatchSource: "home",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Periodical",
      name: site.name,
      url: site.url,
      description: site.standfirst,
      publishingPrinciples: `${site.url}/about/`,
    },
  });
}

function blockHtml(block) {
  switch (block.t) {
    case "h2":
      return `<h2>${esc(block.x)}</h2>`;
    case "q":
      return `<blockquote class="pull"><p>${esc(block.x)}</p>${
        block.by ? `<cite>${esc(block.by)}</cite>` : ""
      }</blockquote>`;
    case "ul":
      return `<ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
    case "note":
      return `<aside class="editors-note"><strong>Editor's note</strong>${esc(block.x)}</aside>`;
    default:
      return `<p>${esc(block.x)}</p>`;
  }
}

export function articlePage(article) {
  const related = sortedArticles()
    .filter((a) => a.slug !== article.slug)
    .sort((a, b) => {
      const score = (x) => (x.section === article.section ? 0 : 1);
      return score(a) - score(b);
    })
    .slice(0, 3);

  const body = `
  <article>
    <header class="article-head">
      <div class="shell">
        <div class="article-head__kicker">
          <a class="label label--signal" href="/${esc(article.section)}/">${esc(sectionName(article.section))}</a>
          <span class="dot" style="width:4px;height:4px;background:var(--rule-strong);border-radius:50%"></span>
          <span class="label">${esc(site.issue)}</span>
        </div>
        <h1>${esc(article.title)}</h1>
        <p class="article-head__dek">${esc(article.dek)}</p>
        ${plate(article.plate, {
          className: "article-plate",
          folio: `Plate ${article.plate} — ${sectionName(article.section)}`,
        })}
      </div>
    </header>

    <div class="shell article-body">
      <aside class="article-rail">
        <dl>
          <div><dt>Written by</dt><dd>${esc(article.author)}</dd></div>
          <div><dt>Published</dt><dd>${esc(longDate(article.date))}</dd></div>
          <div><dt>Reading time</dt><dd>${article.read} minutes</dd></div>
          <div><dt>Filed under</dt><dd><a href="/${esc(article.section)}/" style="border-bottom:1px solid var(--rule-strong)">${esc(
            sectionName(article.section)
          )}</a></dd></div>
        </dl>
      </aside>

      <div class="prose">
        ${article.blocks.map(blockHtml).join("\n        ")}

        <div class="recommend">
          <button class="recommend__btn" type="button" data-rec-button="${esc(article.slug)}" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20V10m0 0 5-6 1 1-1.4 5H18a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H4Z"/></svg>
            <span data-rec-label>Recommend this</span>
          </button>
          <span class="recommend__count" data-rec-count="${esc(article.slug)}" data-loading="true" role="status" aria-live="polite">Loading</span>
        </div>
      </div>
    </div>
  </article>

  <section class="strip">
    <div class="shell">
      <div class="section-bar">
        <h2>Read next</h2>
        <span class="label">From the archive</span>
      </div>
      <div class="strip__rail">${related.map(cardHtml).join("")}</div>
    </div>
  </section>
  `;

  return page({
    title: article.title,
    description: article.excerpt,
    body,
    current: article.section,
    canonical: `/${article.slug}/`,
    dispatchSource: "article",
    ogType: "article",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: article.title,
      description: article.excerpt,
      datePublished: article.date,
      articleSection: sectionName(article.section),
      author: { "@type": "Person", name: article.author },
      publisher: { "@type": "Organization", name: site.name },
      mainEntityOfPage: `${site.url}/${article.slug}/`,
    },
  });
}

export function sectionPage(section) {
  const list = sortedArticles().filter((a) => a.section === section.slug);
  const markKeys = { runway: "dressForm", street: "hanger", craft: "thread", beauty: "dressForm", trade: "hanger" };

  const body = `
  <header class="page-head shell">
    <div>
      <span class="label label--signal">Section</span>
      <h1>${esc(section.name)}</h1>
      <p style="margin-top:1.1rem">${esc(section.blurb)}</p>
    </div>
    ${marks[markKeys[section.slug] || "hanger"]}
  </header>

  <section class="index" style="padding-top:0">
    <div class="shell">
      <div class="section-bar">
        <h2>${list.length} ${list.length === 1 ? "piece" : "pieces"}</h2>
        <span class="label">Most recent first</span>
      </div>
      <div class="entries">
        ${list.map((article, i) => entryHtml(article, i + 1)).join("")}
      </div>
    </div>
  </section>
  `;

  return page({
    title: section.name,
    description: section.blurb,
    body,
    current: section.slug,
    canonical: `/${section.slug}/`,
    dispatchSource: section.slug,
  });
}

export function aboutPage() {
  const body = `
  <header class="page-head shell">
    <div>
      <span class="label label--signal">About</span>
      <h1>The Seam</h1>
      <p style="margin-top:1.1rem">${esc(site.standfirst)}</p>
    </div>
    ${marks.dressForm}
  </header>

  <div class="shell">
    <section class="colophon" style="border-top:2px solid var(--ink)">
      <div>
        <p class="drop">We started in ${site.founded} because the writing about clothes had drifted a long way from the clothes.</p>
        <p>Most fashion coverage is organised around access — who was seated where, which house sent what. That produces a great deal of copy and very little information. ${esc(
          site.name
        )} is organised around the object instead: how a garment is cut, what it is made of, who made it, what it costs to keep, and what happens to it after the second owner.</p>
        <p>That means we spend more time in mills, workrooms and returns warehouses than in show venues, and it means our verdicts are frequently unhelpful to the people selling things. We think this is the correct trade.</p>
      </div>
      <div>
        <span class="label">By the numbers</span>
        <div class="about-grid" style="border-top:1px solid var(--rule);margin-top:.6rem;padding-top:1.2rem">
          <div><p class="staff__name" style="font-size:2rem;margin:0">${articles.length}</p><span class="label">Pieces in this issue</span></div>
          <div><p class="staff__name" style="font-size:2rem;margin:0">${sections.length}</p><span class="label">Standing sections</span></div>
          <div><p class="staff__name" style="font-size:2rem;margin:0">0</p><span class="label">Sponsored articles, ever</span></div>
          <div><p class="staff__name" style="font-size:2rem;margin:0">${new Date().getUTCFullYear() - site.founded}</p><span class="label">Years in print and online</span></div>
        </div>
      </div>
    </section>

    <section id="ethics">
      <div class="section-bar" style="border-top:2px solid var(--ink);padding-top:1.2rem">
        <h2>Editorial ethics</h2>
        <span class="label">Short, because it should be</span>
      </div>
      <div class="prose" style="max-width:none">
        <ul style="max-width:none">
          <li>We buy what we review. Where a garment is lent for photography it is returned, and the loan is stated in the piece.</li>
          <li>We do not accept product to keep, press trips, or paid placement. There is no advertising on this site.</li>
          <li>Affiliate links are not used anywhere. If that changes, it will be disclosed at the top of every affected page before it appears.</li>
          <li>Sources in workrooms and factories are granted anonymity where naming them would put a job at risk. Their employer is always told what will be published.</li>
          <li>Corrections are appended to the foot of the piece with a date, not quietly edited into the text.</li>
        </ul>
      </div>
    </section>

    <section>
      <div class="section-bar" style="border-top:2px solid var(--ink);padding-top:1.2rem;margin-top:2.4rem">
        <h2>Masthead</h2>
        <span class="label">${staff.length} people, one dummy</span>
      </div>
      <div class="about-grid" style="border-top:0">
        ${staff
          .map(
            (person) => `<div class="staff reveal">
              <span class="label label--signal">${esc(person.role)}</span>
              <p class="staff__name">${esc(person.name)}</p>
              <p>${esc(person.bio)}</p>
            </div>`
          )
          .join("")}
      </div>
    </section>
  </div>
  `;

  return page({
    title: "About & masthead",
    description: `Who makes ${site.name}, how it is funded, and the rules it works to.`,
    body,
    current: "about",
    canonical: "/about/",
    dispatchSource: "about",
  });
}

export function notFoundPage() {
  const recent = sortedArticles().slice(0, 3);
  const body = `
  <section class="lost">
    <div class="shell">
      ${marks.thread}
      <span class="label label--signal">Error 404</span>
      <h1>This page came apart at the seam.</h1>
      <p>The address does not match anything we have published. The archive is intact, though — start with these.</p>
      <a class="btn btn--ink" href="/">Back to the current issue</a>
    </div>
  </section>
  <section class="strip">
    <div class="shell">
      <div class="strip__rail">${recent.map(cardHtml).join("")}</div>
    </div>
  </section>
  `;
  return page({
    title: "Page not found",
    description: "That address does not match anything published in The Seam.",
    body,
    canonical: "/404.html",
    showDispatch: false,
  });
}
