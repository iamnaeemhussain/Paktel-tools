# Development log

## Phase 1 — Inspection and preparation

* Inspected the repository: a single commit containing only a `README.md` (`# Paktel-tools`).
  No application code, no hosting configuration, no legacy telecom content, no assets.
* Consequence: no obsolete business content existed to remove, and no legacy URL inventory
  could be recovered. Legacy telecom paths (`/esim/*`, `/roaming*`, `/packages*`) are still
  redirected to the homepage in `public/_redirects` as a precaution in case the domain
  previously served those URLs and search engines still have them indexed.
* Recorded the domain (pak-tel.com) and adopted it as the canonical host.
* Original scaffold (Vite react-ts) was kept; a rewrite was unnecessary because there was
  nothing to migrate.

## Phase 2 — Architecture and design

* Established the design system: slate/navy base, electric-blue accent, white cards,
  system font stack (no web fonts), 2xl/3xl radii, restrained shadows, no gradients beyond
  one hero panel.
* Built: `Layout`, `Header` (mega-menu, mobile drawer, ⌘/Ctrl-K search dialog), `Footer`,
  shared `Button`, `ToolCard`, `Breadcrumbs`, `FAQList`, `Section`, `Icon` registry.
* Tool registry (`src/data/tools.ts`) and route metadata (`src/data/routes.ts`) became the
  single source of truth for navigation, cards, sitemap, breadcrumbs and structured data.

## Phase 3 — Tools (Batch 1 first, then 2 and 3)

Batch 1 (as required first): HEIC→JPG, Image Resizer (KB + pixels), PDF Compressor,
JPG→PDF, Merge PDF, Age Calculator.

Then Batch 2: Image Compressor, PNG→JPG, PDF→JPG, Word Counter, QR Generator.
Batch 3: JSON Formatter, Passport Photo Resizer, JPG→PNG, WebP→JPG, Percentage Calculator,
Date Duration, Split PDF, Rotate PDF, Character Counter, Case Converter.
Pakistan: Salary Tax (TY2026 + TY2027), Zakat, Electricity Bill.

Decisions taken:

* **HEIC decoding** uses `heic2any` (libheif/WASM) loaded only on demand. The library is old
  but is still the only maintained-in-practice browser decoder; alternatives are WASM ports
  of the same code. Flagged as a dependency to watch.
* **PDF compression** offers two honest modes: lossless structure rewrite (small savings,
  text preserved) and page rasterisation (large savings, text becomes an image, clearly
  stated before running). No fake “guaranteed 90%” claims.
* **Target-size resizing** uses a binary search over JPEG quality, then progressive
  downscaling, and reports the achieved size with a warning when a target is unreachable.
* **Pakistan tax** ships both Tax Year 2026 and Tax Year 2027 slabs with a selector, because
  the rates changed between them and a payslip from the current year must use the right table.
* **Electricity** uses S.R.O. 279(I)/2026 base rates with protected/unprotected/lifeline
  logic, and exposes FCA/QTA as user inputs instead of inventing a monthly adjustment.

## Phase 4 — SEO and content

* 44 routes prerendered at build time with per-route head tags; sitemap generated from the
  same table.
* Unique, hand-written copy for all 24 tool pages (steps, formats, limitations, 3–5 FAQs),
  5 category pages, 7 guides and 6 trust/legal pages.
* Structured data limited to `WebSite`, `BreadcrumbList` and `SoftwareApplication`.
* Automated QA (`npm run audit:links`) checks links, canonicals, unique titles/descriptions,
  single H1, orphans and sitemap completeness.

## Phase 5 — Trust and monetisation

* About, Contact, Privacy Policy, Terms, Disclaimer, Cookie Policy written to describe the
  site as built (including the fact that no analytics or ads are active yet).
* Consent banner with “Essential only” / “Allow optional”, persisted in `localStorage`.
* `AdSlot` renders nothing without a real publisher ID **and** granted consent, so no empty
  or misleading ad boxes ship.
* `ads.txt` contains only an explanatory comment — publishing an invented seller record
  would be worse than publishing none.

## Phase 6 — QA

* `tsc -b`: clean. `oxlint`: 0 warnings, 0 errors.
* `npm test`: 9/9 logic tests pass, including published TY2026 tax examples
  (Rs 3,000 on 900k; Rs 162,000 on 2.4M; Rs 3,685,290 including surcharge on 12M).
* `npm run audit:links`: 45 prerendered pages, 44 link targets, no broken links, no orphans,
  unique title/description on every page.
* Prerender smoke test: every route renders without throwing; all tool pages contain an H1,
  “How to use”, related tools and FAQs.
* Browser-based automation was not possible in this environment (Chromium download blocked),
  so interactive testing is documented as a manual procedure in `docs/QA-REPORT.md`.

## Phase 7 — Deployment

* `public/_headers` and `public/_redirects` prepared for Cloudflare Pages; build command and
  output directory documented in `docs/DEPLOYMENT.md`, with verification commands, rollback
  and backup procedure.
* Not deployed: no Cloudflare account access was available in this environment.

## Phase 8 — Expansion

* Batches 2 and 3 plus the Pakistan calculators are already live in this release because
  Batch 1 was verified first and the shared infrastructure made the rest low-risk.
* Next candidates require verified demand data: PDF page-numbering/watermarking, image
  background removal (high CPU, needs a WASM model), IBAN/loan calculators (PK demand).
