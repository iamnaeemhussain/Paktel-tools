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

## Phase 9 — Professional redesign and mass expansion (211 tools)

**Goal.** A visual standard that reads as a professional product rather than a template, and a
tool catalogue built out around the highest-intent keywords — every page functional, none
uploading data.

### Design system

* `src/index.css` rewritten around Tailwind v4 `@theme` tokens: ink colour scale, `--shadow-soft`
  and `--shadow-lift`, a layered radial background, focus-visible rings and a slim scrollbar.
* Primitives: `.surface` (translucent card), `.hero-mesh` + `.hero-grid` (layered gradient hero),
  `.text-gradient`, `.card-hover` (3 px lift), `.tile`, `.fade-up` (disabled under
  `prefers-reduced-motion`), `.prose-tool` (long-form typography), `.checker` (transparency grid).
* Header rebuilt: compact mega menu (11 category cards, four tools each, live counts) instead of
  a 211-link wall; mobile menu capped at six tools per category with a “view all” link.
* Category pages gained an instant filter, a per-category tool count and an empty state.
* Tool pages gained a badge row (category, “runs in your browser”, “free · no sign-up”) and the
  workbench now sits on the shared `.surface` card.

### Tool expansion

| Category | New pages | Approach |
| --- | --- | --- |
| Image | 47 | one parameterised converter, target-size and social-size components, canvas transforms, effects, metadata/base64/colour analysis |
| PDF | 22 | page operations, annotation, metadata editing, text extraction, rendering, image→PDF |
| Text | 38 | a single mode-driven operations component, codecs, JSON/CSV/YAML, Markdown and HTML |
| Developer | 12 | hashes, UUIDs, passwords, JWT, timestamps, regex, cron, colour, TS types, diff |
| Calculators | 36 | spec-driven formulas, unit tables, date/timezone utilities |
| Audio | 12 | Web Audio decode + LAME MP3 encoding, trim/join/effects, MediaRecorder capture |
| Video | 5 | canvas + MediaRecorder re-encoding, audio extraction, metadata |
| Documents | 2 | pdf-lib typesetting, CSV table viewer |
| QR & barcode | 12 | payload builders (Wi-Fi, vCard, WhatsApp, SMS, tel, geo, mailto, VEVENT) and jsbarcode |
| Archive | 2 | JSZip creation and extraction |

Every new tool declares `detail` (how it works) and `limit` (an honest limitation) in
`src/data/toolFamilies.ts`. `src/data/toolContentAuto.ts` turns that metadata into the full page
(long intro, how it works, when to use it, limits, privacy, FAQs, related tools), so no page is
a duplicate of another and none is thin. Hand-written pages keep their bespoke copy.

### Deliberate scope decisions

* **No “Local AI” category.** A browser-only transcription or background-removal tool needs a
  40–200 MB model fetched from a third-party CDN, which breaks both the no-backend promise and
  the no-external-requests privacy claim. Rather than ship a “coming soon” page, the category is
  omitted and the reason recorded here. Background removal is implemented honestly as
  colour-key removal instead of pretending to be segmentation.
* **YAML** uses a purpose-written subset parser/serialiser (mappings, sequences, scalars, comments).
  Anchors, custom tags and merge keys are not supported, and the page says so.
* **Video** re-encodes in real time through MediaRecorder. Anything faster needs a WASM ffmpeg
  build (~30 MB), which was rejected on weight grounds.
* **PDF text and annotation** use the built-in Latin fonts; non-Latin input is rejected with a
  clear message rather than producing blank glyphs.
* **GST/VAT rates are user input.** A default of 18% is pre-filled and labelled as an editable
  example, never as a claim about current statute.

### Verification for this phase

* `npx tsc -b` — 0 errors; `npx oxlint src` — 0 warnings, 0 errors.
* `npm test` — 17/17 logic tests (added MD5 vectors, CSV quoting, cron phrasing, number words,
  amortisation, compound interest, margin/markup, unit factor round-trips).
* `npm run build` — 237 routes prerendered; `npm run audit:links` — 238 pages, 0 broken links,
  0 orphans, no duplicate or over-long titles.
* `scripts/test-logic.mjs` and the QA report list the manual browser procedures for the paths
  that cannot be automated here (microphone, MediaRecorder, Web Audio, clipboard, file pickers).

### Security headers corrected for the new capabilities

* `Permissions-Policy` now allows `microphone=(self)` — previously `microphone=()` would have
  blocked the voice recorder outright. Camera, geolocation, payment and USB stay disabled.
* CSP gained `media-src 'self' blob: data:` so `<audio>`/`<video>` blob previews play in
  production; `worker-src 'self' blob:` already covered the PDF.js worker.

## Phase 10 — Brand identity

* The owner supplied a finished logo lockup (monogram “P” with crossed wrenches and a
  PAK-TEL / TOOLS wordmark) as a 1024 px RGBA PNG. The transparent background was kept; the
  faint dust particles outside the artwork were removed with an alpha threshold plus a
  connected-component filter, so nothing grey appears on light backgrounds.
* Derived assets, all committed under `public/`:
  * `logo.png` — full lockup, transparent, used in the footer and as the schema.org logo.
  * `logo-mark.png` — monogram only, transparent, used beside the wordmark in the header.
  * `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`
    — the monogram inset in a navy rounded tile with a hairline gold edge. The tile exists
    because the navy monogram alone disappears against dark browser chrome; a light tile was
    rejected as off-brand.
  * `site.webmanifest` — name, theme colour and 192/512 icons for Android install prompts.
  * `og-image.png` — regenerated 1200 × 630 social card in the brand navy/gold palette
    (down from 1.6 MB to 130 kB).
* `index.html` now declares PNG favicons, the Apple touch icon and the manifest. The old
  placeholder `favicon.svg` was deleted so browsers cannot prefer it.
* Header and footer now render the real mark instead of a “PT” text square. Images carry
  explicit `width`/`height` (no layout shift) and the footer lockup is lazy-loaded.
* The homepage head gained build-time `Organization` JSON-LD with `logo` and `email` —
  added in `scripts/prerender.mjs`, not only in the client `useEffect`, so crawlers and
  social scrapers that do not run JavaScript still see it.

## Phase 11 — Premium redesign and a build that survives Cloudflare

### The deploy failure

The first Cloudflare build failed with only the wrapper line “Running custom build `npm run build`
failed”. Reproducing it locally showed the cause: with `NODE_ENV=production` npm installs 70
packages instead of 114 and skips `devDependencies`, so the build died at `sh: 1: tsc: not found`
(and would have died at `vite` immediately after). Fixes:

* `.npmrc` with `include=dev` — forces devDependencies during install even when the host sets
  `NODE_ENV=production`. Verified by installing and building a clean copy with that variable set.
* `.nvmrc` (`22`) plus `engines: ^20.19 || >=22.12` in `package.json`, because Vite 8 refuses older
  Node versions.
* `scripts/preflight.mjs` runs before the typecheck and prints the diagnosis (Node version, missing
  `tsc`/`vite`) instead of a bare shell error. It is referenced by the `preflight` script and the
  build chain.
* `docs/DEPLOYMENT.md` gained a troubleshooting section; `docs/OWNER-ACTIONS.md` now warns against
  `NODE_ENV=production` and pins Node 22.

### The redesign

The site had drifted: a blue/slate palette that did not match the navy-and-gold logo, a home page
that was a wall of 66 tool cards, and tool pages whose chrome changed shape between categories.

* **Tokens first.** `src/index.css` now defines the brand palette (`ink`, `gold`, `sand`), two
  self-hosted variable fonts (Manrope for display, Inter for UI), shadows and one set of primitives:
  `.shell`, `.surface`, `.workbench`, `.btn-*`, `.field`, `.label`, `.chip-*`, `.eyebrow`,
  `.h-display`, `.section-title`, `.panel-title`, `.prose-tool`, `.tile-ink`, `.hero`.
* **One shell for 211 tools.** Breadcrumb → category/privacy chips → display H1 → lede → workbench
  card (bar with icon and “runs on this device”) → step list → long-form copy → FAQs → sticky
  sidebar (related tools, guides, privacy card). Every tool page is structurally identical.
* **Home page rebuilt** around the brand: hero with gold gradient headline, search, popular chips
  and a four-figure stat row; a category browser; popular tools; a “why” grid; a navy privacy panel;
  then per-category previews separated by hairlines; guides; FAQs; a closing call to action.
* **Header and footer.** The mega menu is a three-column card with navy icon tiles and gold counts;
  the footer is a navy panel with the logo lockup, a two-column category index and a gold hairline.
* **Global colour remap.** Every `blue-*`/`indigo-*`/`sky-*` utility across the tool components was
  mapped onto the brand tokens (buttons → navy, accents → gold, borders → sand), so 51 components
  that were never touched by hand now match. Neutral greys were warmed from `slate` to `sand` for
  surfaces and borders while text keeps slate greys for legibility.
* **Content fixes found during the redesign.** Auto-generated step lists were media-specific even on
  calculators (“check the preview … download”), so the generator now has a per-category step flow
  and a separate `stepNote` for the single honest caveat. Free-use copy is category-aware too.
* Accessibility: custom CSS moved into `@layer components` so utilities (spacing, sizing) still win;
  focus rings are gold, range inputs use the gold accent, contrast was measured rather than assumed.

### Verification

`tsc -b` 0 errors · `oxlint` 0 warnings/errors · 17/17 logic tests · 237 routes prerendered ·
`audit:links` 238 pages / 241 targets clean · clean-room build with `NODE_ENV=production` passes ·
contrast ratios recorded in `docs/QA-REPORT.md` § 4.

## Phase 12 — Installable PWA and deeper SEO content

### Why this phase exists

Two requirements from the brief were still open: the site could not be installed, and
tool pages ended at “related tools” without answering the formats/browser questions
people actually type. Both are now addressed without touching how any tool works.

### Installable app (§21 of the brief)

| Requirement | Where it lives |
| --- | --- |
| `manifest.webmanifest` — name, short name, description, start URL, scope, display, theme/background, icons, maskable icons, orientation, categories, shortcuts | `public/manifest.webmanifest` |
| Icon set 48/72/96/128/144/152/192/384/512 + maskable variants, derived from the official mark | `public/icons/`, generated from `/tmp/mark.png` at a 1024 px master |
| Service worker: app shell, navigation, CSS/JS, fonts, icons, static content, offline fallback | `scripts/sw-template.js`, emitted by `scripts/build-sw.mjs` into `dist/sw.js` |
| Versioned caches, old-cache cleanup, safe updates, navigation fallback, runtime expiration | cache names `pak-tel-<hash>` and `pak-tel-runtime-<hash>`; hash = SHA-256 of `index.html` + precache URL list |
| Offline UX: connectivity detection, online/offline indicator, update notice, storage view, install button and instructions | `src/lib/pwa.tsx`, `src/components/pwa/PwaUI.tsx`, `/app/` page |
| Never cache user files | the worker only ever handles same-origin GET requests for site assets; user files never go through `fetch` |

Deliberate limits, stated on `/app/` rather than glossed over:

* Tools whose libraries are large (`heic2any`, `pdf.js`, `pdf-lib`, `lamejs`) are **not**
  precached — the cap is 160 KB per asset, and anything heavier is fetched on first use
  and cached at runtime. Those tools therefore need one online use before they work
  offline. The app page lists which is which.
* Nothing is precached that a user did not ask for: no analytics, no third-party hosts.
* The install prompt is offered once per session and only from the header, the footer, the
  mobile menu and `/app/` — never as a modal over a tool.

### Content depth

* Every tool page now carries **Formats, sizes and browser support** and **Troubleshooting**
  sections, written per category (eleven categories, each with its own formats, browser
  requirements, practical size ceiling and failure modes). Hand-written pages get the same
  two sections spliced in before their privacy section, so all 208 pages answer the same
  baseline questions without duplicating each other’s prose.
* Six new guides were added to the existing nine: JPG vs PNG vs WebP, compressing to a
  target size, image dimensions for websites, formatting and validating JSON, Base64,
  and percentages. Each links to the tool it supports and is linked back from the
  category page and the tool page’s related-guides list.
* `scripts/keyword-map.mjs` generates `docs/KEYWORD-MAP.md` from the built pages, so the
  keyword inventory can never drift from what is published. No volume figure is invented;
  those columns stay with the owner.

### Indexing decisions

* `/offline/` is `noindex, follow` — it is a fallback view, not a substitute for any real
  page, and it must never be treated as the canonical version of a tool.
* `/app/` documents installation and storage and is indexed on purpose: it is the page
  people search for when the install prompt does not appear.
* The manifest `start_url` is `/` and `scope` is `/`, so there is no second app URL to
  compete with the site.

### Verification

245 routes prerendered (208 tool pages, 11 categories, 15 guides, 9 trust pages, home,
404) · sitemap 244 URLs · service worker precaches 74 URLs, none above the 160 KB cap ·
`/offline/` noindex confirmed in the built HTML · `/manifest.webmanifest` served as
`application/manifest+json` with `Cache-Control: no-cache` · `sw.js` served from root scope
with `Service-Worker-Allowed: /`.

## Phase 13 — The Cloudflare deploy that rebuilt itself

### What the log showed

The deploy ran fine until the deploy command:

1. `npm run build` succeeded (prerender: 237 routes on `main` at the time).
2. `npx wrangler deploy` found **no Wrangler config**, decided the project was a Vite app,
   installed `@cloudflare/vite-plugin`, wrote a `wrangler.jsonc`, added Wrangler entries to
   `.gitignore` and **re-ran `npm run build`** inside its own build environment.
3. That second build routed the SSR bundle through the Vite plugin, which writes
   `dist-ssr/assets/entry-server-<hash>.js` instead of `dist-ssr/entry-server.js`.
4. `scripts/prerender.mjs` imported the hard-coded path and died with
   `ERR_MODULE_NOT_FOUND: .../dist-ssr/entry-server.js`, failing the deploy.

### The fix

* **`wrangler.jsonc` committed at the repository root.** It declares an assets-only Worker
  (`assets.directory: ./dist`), `not_found_handling: "404-page"` — so unknown URLs return the
  prerendered 404 page with a real 404 status rather than a 200 SPA fallback that Google
  reads as a soft 404 — and `html_handling: "auto-trailing-slash"` to match the trailing-slash
  canonicals. With a config present, wrangler no longer auto-configures anything.
* **`scripts/prerender.mjs` no longer assumes a filename.** It searches for the SSR bundle
  (`dist-ssr/entry-server.js`, then `entry-server*.js`, then `assets/entry-server*.js`),
  logs which one it used, and throws a readable error if none exists. Verified by moving the
  bundle to `dist-ssr/assets/entry-server-CXXf1U4s.js` and re-running the prerender: 245
  routes prerendered from the alternative location.
* **`scripts/build.sh` verifies its own output** before finishing: `index.html`, `404.html`,
  `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `sw.js`, `_headers`, `_redirects` and
  two spot-checked pages must exist and be non-empty, otherwise the build exits 1. A
  half-written `dist` can no longer be uploaded as a "successful" deploy.
* `npm run deploy` added as the documented deploy command; `.wrangler` state is gitignored.

### Verification

`npx wrangler deploy --dry-run` reads 606 files from `dist/`, uploads a 0.3 KiB worker stub,
and exits without prompting for settings — i.e. no auto-config, no rebuild. Full local build
remains green: 245 routes + 404, sitemap 244 URLs, service worker 74 precached URLs.

### Phase 13 follow-up — hardening after a retried build

A retried deployment rebuilt the pre-fix commit and reproduced the same error, so the
deploy path was hardened further:

* `scripts/preflight.mjs` now fails with an actionable message if `wrangler.jsonc` is
  missing, if it has no `assets.directory`, or if it would serve `single-page-application`
  fallback (soft 404s) — the three ways this deploy can silently go wrong.
* `scripts/build.sh` deletes `wrangler.json` / `.assetsignore` if a Vite-plugin build leaves
  them in `dist`, and fails if any remain — build machinery must never be uploaded as a site
  file. It also spot-checks `/app/` and `/offline/` now that they exist.
* `npm run deploy` pins the major version (`npx --yes wrangler@4 deploy`) instead of
  resolving whatever `wrangler` is latest; wrangler is deliberately **not** a dependency,
  because it drags a 153 MB `workerd` binary into every CI install.
* `docs/DEPLOYMENT.md` §1.2 explains that a retried deployment rebuilds its original commit,
  and gives the three log signals that identify an old build.
