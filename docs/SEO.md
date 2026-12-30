# SEO documentation — Pak-Tel Digital Tools

Everything here follows current Google Search Essentials, the SEO Starter Guide, the
“creating helpful content” guidance and the page-experience guidance. No ranking,
indexing or AdSense outcome is guaranteed — these are the technical and editorial
foundations, not a promise.

---

## 1. Keyword research

### 1.1 Method (repeatable)

1. Collect seed terms from Google autocomplete, “related searches”, People Also Ask,
   Google Trends (interest by region: US, UK, CA, PK, IN) and manual SERP review for
   each tool theme.
2. Classify each term by **intent**: *tool*, *how-to*, *definition*, *comparison*.
3. Review the top 10 results for each head term and record **who ranks and with what**:
   a full web app, a thin doorway page, or a guide. A SERP full of thin converter pages
   is an opportunity for a page with real instructions and honest limitations.
4. Verify volume in Google Keyword Planner (owner action). **No volume figure is
   published on the site or in this repository unless it came from a verified export.**
   Third-party estimates are labelled as estimates; unverified terms are marked
   “volume unavailable”.

### 1.2 Keyword themes targeted (metrics not verified)

| Theme | Representative queries | Intent | Markets | Page |
| --- | --- | --- | --- | --- |
| HEIC conversion | heic to jpg, convert heic to jpg, heic to jpeg online | tool | US, UK, CA, IN, PK | `/heic-to-jpg/` |
| Target-size resizing | resize image to 50kb, resize image to 100kb, photo resizer 20kb | tool | IN, PK, US | `/image-resizer/` |
| Image compression | compress image online, reduce image size, compress jpg | tool | all | `/image-compressor/` |
| Format conversion | png to jpg, jpg to png, webp to jpg | tool | all | three dedicated pages |
| Passport photos | passport photo size, 35x45 photo, passport photo maker | tool + how-to | PK, IN, US, UK | `/passport-photo-resizer/` |
| PDF compression | compress pdf, reduce pdf size, shrink pdf offline | tool | all | `/pdf-compressor/` |
| PDF assembly | merge pdf, combine pdf files, jpg to pdf | tool | all | `/merge-pdf/`, `/jpg-to-pdf/` |
| PDF extraction | pdf to jpg, split pdf, rotate pdf | tool | all | three dedicated pages |
| Writing utilities | word counter, character counter, case converter | tool | all | `/word-counter/` etc. |
| Format choice | jpg vs png, png vs webp, which image format | info + tool | all | `/guides/jpg-png-webp-which-format/` |
| Web image sizing | image size for website, hero image dimensions | info | all | `/guides/resize-images-for-websites/` |
| JSON work | format json, fix invalid json, json validator | tool + how-to | all | `/json-formatter/`, `/guides/format-and-validate-json/` |
| Encoding | what is base64, decode base64 | info + tool | all | `/guides/base64-explained/`, `/base64-decoder/` |
| Developer utilities | json formatter, json validator online | tool | all | `/json-formatter/` |
| QR codes | free qr code generator, wifi qr code | tool | all | `/qr-code-generator/` |
| Age / dates | age calculator, days between dates, percentage calculator | tool | all | three calculator pages |
| Pakistan tax | salary tax calculator pakistan, income tax calculator 2025-26 | tool + info | PK | `/pk/salary-tax-calculator/` |
| Pakistan utilities | zakat calculator, electricity bill calculator pakistan | tool | PK | `/pk/zakat-calculator/`, `/pk/electricity-bill-calculator/` |

**Volume, difficulty and CPC: unavailable in this repository.** Keyword Planner data is
account-bound and cannot be fetched here; inventing figures would breach the project
rules. Run the export before prioritising new pages.

### 1.3 Prioritisation rules

Order of precedence when choosing the next page:

1. Search demand (verified, not guessed).
2. Ability to build a **better** tool than what currently ranks (faster, private, clearer).
3. Intent match — a tool page for a tool query, a guide for a how-to query.
4. Competition type on the SERP (thin doorways rank low on trust signals).
5. Commercial potential (AdSense RPM by vertical: finance/utilities outrank file utilities).
6. Technical feasibility in a browser without paid infrastructure.
7. Fit with the digital-utilities scope.

### 1.4 Why no country-specific duplicates

Separate pages are created only where content genuinely differs: Pakistan tax, zakat and
electricity use Pakistani rates, regulators and sources. Everything else serves a global
audience in English, so duplicating it per country would create thin near-duplicates.
No `hreflang` is used because no true alternate-language versions exist.

---

## 2. On-page standards (enforced per tool page)

1. Unique `<title>` (≤ ~60 characters of meaningful text) and description (≤ 175 chars).
2. One `<h1>` naming the task, not the brand.
3. The working tool immediately under the heading — no content wall before the tool.
4. Privacy statement next to the interface, and only where processing is genuinely local.
5. Numbered how-to steps.
6. Supported formats **and limitations**.
7. Original prose: what the format is, why the problem exists, what the trade-offs are.
8. 3–5 FAQs answering objections and edge cases.
9. Related tools, category link, related guide, privacy link.
10. “Last reviewed” date on every page with factual claims (notably the Pakistan calculators).

Content is written for the reader first. No paragraph exists to pad word count; if a
section would only repeat the tool description, it is not written.

---

## 3. Technical SEO

| Requirement | Implementation |
| --- | --- |
| Crawlable HTML | 245 routes prerendered at build time (`scripts/prerender.mjs`): 208 tool pages, 11 category hubs, 15 guides, 9 trust pages, home, 404 |
| Unique titles/descriptions | Shared route table + automated uniqueness check in `scripts/check-links.mjs` |
| Canonicals | Absolute, trailing-slash, generated per route and re-applied client-side |
| Sitemap | Generated from the same route table as the pages; every URL verified to exist — 244 URLs (`/404/` and `/offline/` excluded) |
| robots.txt | `Allow: /`, sitemap reference, no crawl-delay |
| Status codes | Static hosting returns 200 for real pages, 404.html for unknown paths |
| Redirects | `_redirects` fixes missing trailing slashes and retires legacy telecom URLs |
| Breadcrumbs | Visible component + `BreadcrumbList` JSON-LD |
| Structured data | `WebSite` + `Organization` (home), `BreadcrumbList` (all), `SoftwareApplication` (tools), `Article` (guides) |
| Social metadata | Open Graph + Twitter card tags on every page |
| Mobile | Mobile-first layout, 44 px touch targets, no horizontal scroll at 360 px |
| Performance | Route-level code splitting; heavy libraries dynamic-imported and excluded from the service-worker precache; self-hosted variable fonts (Manrope + Inter, Latin `woff2`, `font-display: swap`, preloaded) |
| Images | No decorative raster images on landing pages; canvas previews are generated locally |
| No duplicate indexables | One canonical URL per page, no parameterised duplicates, no second “app” URL (PWA `start_url` is `/`) |
| No accidental noindex | Checked automatically; `/404/` and `/offline/` are `noindex, follow` and absent from the sitemap |

Structured data deliberately excludes `AggregateRating`, `Review`, `FAQPage` markup with
hidden content, prices and availability, because none of those would be truthful.

---

## 4. Internal linking model

```
Home
 ├─ category pages (11) ───────── every tool in the category
 ├─ popular tools (8)
 └─ guides (3 on home, all 15 on /guides/)

Tool page
 ├─ breadcrumb → category → home
 ├─ related tools (same category, hand-picked cross-category where useful)
 ├─ relevant guide(s)
 └─ privacy policy + verification guide

Guide
 ├─ breadcrumb → guides → home
 ├─ CTA to the matching tool
 └─ more guides (sidebar)

Footer (site-wide): all categories, popular tools, trust pages, sitemap
```

`npm run audit:links` fails the build check if any page is orphaned, if any internal link
points to a non-existent page, or if the sitemap and the pages disagree.

---

## 4a. Page inventory and the keyword map

* `docs/KEYWORD-MAP.md` is **generated** by `node scripts/keyword-map.mjs` from the built
  `dist/` output. It lists every tool page with its primary keyword (the slug — the phrase
  the page is built to answer), secondary terms taken from the title, H1 and description,
  and empty volume/difficulty columns for the owner to fill from a verified export.
  Because it is generated, it cannot drift from what is published.
* Guides are listed separately with the tool each supports, so every informational page has
  a commercial counterpart and every tool page has an informational one.
* The “country variants deliberately not built” table records the decisions *not* taken:
  no per-country duplicates of universal tools, no `hreflang` without translated content.

## 4b. Content depth on tool pages

Every tool page is assembled from the same ordered skeleton, but the substance differs per
tool and per category:

| Block | Source of the content |
| --- | --- |
| Intro (2 paragraphs) | The tool’s own detail line plus a category-specific privacy explanation |
| How it works | Mechanism paragraph per category (canvas, PDF worker, Web Crypto, Web Audio…) |
| When this tool helps | Category use cases, tool name woven in |
| Limits worth knowing | `tool.limit` where the tool defines one, otherwise the category ceiling |
| Formats, sizes and browser support | Per-category: accepted inputs, output, required APIs, practical size ceiling |
| Troubleshooting | Per-category failure modes with the fix, plus tool-specific notes on hand-written pages |
| FAQs | 3–5 questions per tool, answered in one or two sentences |
| Related tools / privacy / guides | Generated from the category tree |

Hand-written pages (image, PDF, text and calculator families) keep their own steps, examples
and FAQs; the formats and troubleshooting blocks are spliced in before their privacy section
so no page is missing them.

There is a deliberate ceiling on length: the median tool page is ~790 words and the longest
hand-written page ~1,540. Padding a page past what the tool needs would be filler, which the
brief forbids.

## 4c. SEO for the installed app

| Risk | Decision |
| --- | --- |
| The app competing with the site for the same queries | One domain, one canonical per page. `start_url` is `/` and `scope` is `/`; there is no `/app-shell` duplicate. |
| The offline fallback being indexed as a version of a tool | `/offline/` is `noindex, follow`, excluded from the sitemap, and never linked from a tool page except while offline. |
| Content only reachable inside the installed app | The site is fully prerendered; the app is the same pages plus caching. Nothing is install-gated. |
| Install prompts harming Core Web Vitals or UX | The prompt is a small inline button in the header/footer/`/app/`, never a modal over a tool; it does not shift layout (fixed-size slot). |
| Tempting “download our app” doorway pages | Not built. `/app/` is the single page that explains installation, and it is genuinely useful to a visitor whose browser does not show a prompt. |

---

## 5. Post-launch workflow

### First week
1. Verify the domain in Google Search Console (DNS TXT record).
2. Submit `https://pak-tel.com/sitemap.xml`.
3. Use URL Inspection on the homepage, one category page, one tool page and one guide; request indexing.
4. Confirm `robots.txt` and the sitemap return 200 and are not blocked by Cloudflare.
5. Confirm analytics (once enabled) records page views but **no** file events with names.
6. Fix any indexing or mobile-usability warnings.

### First month
1. Review impressions and queries in Search Console; look for queries where the page ranks 8–20.
2. Rewrite titles/descriptions for pages with impressions but a CTR below ~2%.
3. Read the queries you rank for that you do not explicitly target — those are missing intents.
4. Check the Pages report: “Crawled – currently not indexed” usually means thin or duplicative value.
5. Improve the weakest tool page first (usually the one with the worst engagement).

### Ongoing (monthly)
1. Update figures in the Pakistan calculators after each Finance Act / NEPRA notification and change the review date.
2. Re-test every tool manually after dependency updates (`docs/QA-REPORT.md` procedure).
3. Add tools only where verified demand exists; retire pages that never earn impressions.
4. Improve internal links to pages with rising impressions but low positions.
5. Earn mentions the hard way: answer questions in communities where the tool genuinely helps, publish the privacy methodology, keep the tools fast. No paid links, no link exchanges, no click farms, no traffic bots, no scraped content.
6. Review the AdSense policy centre and Search Console manual actions monthly.

### Never
* Buy backlinks or use PBNs.
* Generate bulk near-duplicate pages for keyword permutations.
* Manipulate engagement metrics.
* Publish AI-generated filler without review.
* Claim guaranteed rankings or guaranteed AdSense approval.

---

## 6. What the category leaders do — and what we copy or refuse

Reviewed as a reader, not scraped: TinyWow, iLovePDF, iLoveIMG, Online-Convert,
Calculator.net. Structural observations only; no text, layouts or assets are reused.

| Site | What works | What we deliberately do differently |
| --- | --- | --- |
| TinyWow | Instant tool-first pages, no signup, clear free limits | Their limits exist because processing happens on their servers. Ours has no daily cap, because the work happens on your device. |
| iLovePDF | Strong category hubs, related-tool rails, formats stated up front | We keep the hub-and-rail structure and the format clarity, but never gate a download behind an account or an “upgrade”. |
| iLoveIMG | Batch-first interface, before/after size visible | Same visibility of output size; no watermark on free output. |
| Online-Convert | Enormous format matrix, long-tail coverage | We cover common conversions and say plainly when a format is not supported instead of generating a thin page for every permutation. |
| Calculator.net | Genuine reference depth, formulas shown, no clutter | We show the formula and assumptions on every calculator page, and put a review date where rates change (Pakistan tax, zakat, electricity). |

Anti-patterns explicitly not implemented: empty tool pages that only exist to hold a
keyword, doorway pages for country or size permutations, mass-generated articles, copied or
spun competitor text, hidden text, cloaking, redirect chains, duplicate titles, tools that
fail silently, intrusive interstitials, fake ratings or testimonials, indexed internal search
URLs, calculators with unverified figures, and privacy claims that the code does not support.

## 7. Roadmap

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Foundations: prerendered routing, canonicals, sitemap, robots, breadcrumbs, JSON-LD, 404, headers | Done |
| 2 | Tool depth: per-tool content, FAQs, formats, troubleshooting, examples | Done |
| 3 | Authority: guides per category, keyword map, trust pages, privacy methodology | Done (15 guides) |
| 4 | Installable app: manifest, icons, service worker, offline UX, `/app/` page | Done |
| 5 | Launch and measurement: Search Console, Lighthouse on the live URL, field Core Web Vitals, refresh loop | Owner — see `docs/OWNER-ACTIONS.md` |

No phase promises rankings or AdSense approval. Phases 1–4 are code and content; phase 5 is
measurement, and it cannot start until the site is deployed.
