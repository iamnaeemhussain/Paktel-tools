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
| Crawlable HTML | 237 routes prerendered at build time (`scripts/prerender.mjs`) |
| Unique titles/descriptions | Shared route table + automated uniqueness check in `scripts/check-links.mjs` |
| Canonicals | Absolute, trailing-slash, generated per route and re-applied client-side |
| Sitemap | Generated from the same route table as the pages; every URL verified to exist |
| robots.txt | `Allow: /`, sitemap reference, no crawl-delay |
| Status codes | Static hosting returns 200 for real pages, 404.html for unknown paths |
| Redirects | `_redirects` fixes missing trailing slashes and retires legacy telecom URLs |
| Breadcrumbs | Visible component + `BreadcrumbList` JSON-LD |
| Structured data | `WebSite` (home), `BreadcrumbList` (all), `SoftwareApplication` (tools) |
| Social metadata | Open Graph + Twitter card tags on every page |
| Mobile | Mobile-first layout, 44 px touch targets, no horizontal scroll at 360 px |
| Performance | Route-level code splitting; heavy libraries dynamic-imported; no web fonts (system stack) |
| Images | No decorative raster images on landing pages; canvas previews are generated locally |
| No duplicate indexables | One canonical URL per page, no parameterised duplicates |
| No accidental noindex | Checked automatically; only `/404/` is `noindex` |

Structured data deliberately excludes `AggregateRating`, `Review`, `FAQPage` markup with
hidden content, prices and availability, because none of those would be truthful.

---

## 4. Internal linking model

```
Home
 ├─ category pages (5) ────────── every tool in the category
 ├─ popular tools (8)
 └─ guides (3 on home, all on /guides/)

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
