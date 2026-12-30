# Pak-Tel Digital Tools

Free, privacy-first browser utilities for **https://pak-tel.com/** — 208 working tools across 11 categories, original guides, technical SEO, and a ready-to-activate advertising framework.

Every file operation (image conversion, resizing, PDF merging, audio encoding, video trimming, zipping, QR generation) happens **inside the visitor's browser**. There is no upload endpoint anywhere in this project, and no server-side component to deploy.

---

## 1. Stack

| Concern | Choice | Why |
| --- | --- | --- |
| UI | React 19 + TypeScript | Component reuse, strict typing on file-handling code |
| Type | Manrope (display) + Inter (UI/text) | Self-hosted variable fonts, no external font CDN |
| Build | Vite 8 | Fast HMR, code splitting, static output |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) | Small CSS, consistent design tokens |
| Icons | lucide-react (explicit registry) | Only the icons used are bundled |
| Routing | react-router-dom 7 | Real URLs for every tool |
| Images | Canvas API + `heic2any` (WASM) | HEIC decoded locally; `heic2any` only loads on HEIC pages |
| PDF read | `pdfjs-dist` (PDF.js) | Rendering and text extraction; lazy-loaded |
| PDF write | `pdf-lib` | Merge, split, rotate, annotate, images→PDF; lazy-loaded |
| ZIP | `jszip` | Batch downloads, ZIP creation and extraction |
| QR / barcode | `qrcode`, `jsbarcode` | Client-side QR and retail barcode rendering |
| Audio | Web Audio API + `@breezystack/lamejs` | Real MP3 encoding in JavaScript; WAV written by hand |
| Video | Canvas + `MediaRecorder` | Frame-accurate re-record without a server |
| Markdown | `marked` + `dompurify` + `turndown` | Render, sanitise and reverse Markdown/HTML |
| Hosting | Cloudflare Pages (static) | Free tier, global CDN, custom headers |

**No paid service, database, backend, user account or authentication is used or required.**

Heavy libraries are split into separate chunks and imported dynamically, so the first paint never pays for them: `heic2any` (~345 kB gzip) only on HEIC conversion, `pdfjs-dist` (~134 kB gzip) only on PDF-reading tools, `pdf-lib` (~175 kB gzip) only on PDF-writing tools, the LAME MP3 encoder only when audio is encoded.

---

## 2. Getting started

```bash
npm install
npm run dev         # http://localhost:5173
npm run build       # preflight + typecheck + client build + SSR build + prerender + sitemap
npm run preview     # serve the built output
npm test            # 17 pure-logic tests (dates, tax, MD5, CSV, cron, words, maths, units)
npm run lint        # oxlint
npm run audit:links # static QA over dist/ (links, canonicals, titles, orphans, sitemap)
```

`npm run build` runs five stages:

0. `node scripts/preflight.mjs` — checks the Node version and that `tsc`/`vite` are installed,
   with an actionable message instead of `sh: 1: tsc: not found`.
1. `tsc -b` — typecheck (fails the build on any type error).
2. `vite build` — client bundle into `dist/`.
3. `vite build --ssr src/entry-server.tsx` — SSR bundle in `dist-ssr/`.
4. `node scripts/prerender.mjs` — renders all 245 routes to static HTML, injects per-route
   `<title>`, description, canonical, Open Graph and robots tags, writes `dist/sitemap.xml`
   and `dist/404.html`, then deletes `dist-ssr/`.

Output in `dist/` is a plain static site: no runtime, no server code.

---

## 3. Project structure

```
public/
  robots.txt          # allows all crawlers, points to the sitemap
  ads.txt             # commented template — no invented publisher ID
  _headers            # Cloudflare Pages security + cache headers (CSP, HSTS…)
  _redirects          # legacy telecom URLs → homepage; slash normalisation
  logo.png            # full brand lockup, transparent (footer, schema.org logo)
  logo-mark.png       # monogram only, transparent (header brand)
  favicon-16.png      # browser tab icons, transparent-safe navy tile
  favicon-32.png
  apple-touch-icon.png
  icon-192.png        # web app manifest icons
  icon-512.png
  site.webmanifest    # install metadata: name, theme colour, icons
  og-image.png        # 1200 × 630 social card

scripts/
  preflight.mjs       # Node + devDependency check with actionable error messages
  build.sh            # client + SSR + prerender pipeline
  prerender.mjs       # static HTML generation, head tags, sitemap, 404
  check-links.mjs     # QA: links, canonicals, unique titles, orphans, sitemap
  test-logic.mjs      # logic tests for pure helpers and calculator formulas

src/
  components/
    layout/           # Header (mega menu + search dialog), Footer, Layout
    seo/Seo.tsx       # client-side head management (mirrors the build-time head)
    tools/            # FileDropzone, ToolLayout, PrivacyNote, shared form controls
    ui/               # Button, Icon registry, ToolCard, FAQ, Breadcrumbs, Section
    ads/AdSlot.tsx    # consent-gated, renders nothing until a real ID exists
    consent/          # ConsentBanner (essential vs optional)
  data/               # tool registry (208 entries), route metadata, guides, copy
    tools.ts          # hand-written tools + NEW_TOOLS from toolFamilies.ts
    toolFamilies.ts   # generated-family metadata (name, SEO copy, detail, limits)
    toolContentAuto.ts# long-form content built from each tool's own metadata
    units.ts          # unit-conversion tables, including marla/kanal/tola
  index.css           # design system: navy/gold tokens, buttons, fields, chips, workbench shell
  lib/                # shared pure helpers: utils, md5, csv, cron, words, exif, audio, video
  tools/
    image/            # conversion, resize, crop, effects, metadata, colour, base64
    pdf/              # page ops, annotation, metadata, text extraction, rendering
    text/             # counters, case/clean-up ops, codecs, JSON/CSV/YAML, Markdown
    dev/              # hashes, UUIDs, passwords, JWT, timestamps, regex, cron
    calc/             # date maths, money, health, units, PK tax/zakat/electricity
    audio/            # MP3/WAV conversion, trim, join, effects, recording
    video/            # trim, compress, mute, extract audio, metadata
    docs/             # text→PDF, CSV viewer
    qr/               # QR payload builders, barcode formats
    archive/          # ZIP creation and extraction
    registry.tsx      # slug → lazy component map (single source for ToolPage)
  pages/              # home, category, tool, guides, legal
```

---

## 4. Design system

One visual language across all 208 tools, taken from the brand mark: deep navy (`ink`), warm gold
(`gold`) and ivory (`sand`), with Manrope for display type and Inter for UI and body text. Both
fonts are self-hosted variable files (`@fontsource-variable`), so there is no Google Fonts request.

Everything a page needs is a small set of primitives in `src/index.css`:

| Primitive | Used for |
| --- | --- |
| `.shell` | One container width and gutter for every page |
| `.surface`, `.workbench`, `.workbench-bar` | Cards and the tool workbench shell |
| `.btn`, `.btn-primary`, `.btn-gold`, `.btn-outline`, `.btn-ghost` | Every button, icon button excepted |
| `.field`, `.label` | Inputs, selects, textareas and their labels |
| `.chip`, `.chip-gold`, `.chip-mint`, `.chip-dark` | Category badges, privacy badges, filters |
| `.eyebrow`, `.h-display`, `.section-title`, `.panel-title` | Heading hierarchy |
| `.prose-tool` | Long-form copy on tool, category and legal pages |
| `.hero`, `.hero-grid`, `.text-gradient`, `.hero-rule` | Homepage hero |

Tool pages share one shell: breadcrumb, category + privacy chips, display heading, lede, then a
`.workbench` card that contains the interactive tool, followed by the step list, long-form content,
FAQs and a sticky sidebar. Because the primitives live in one file, a change to a button or a field
applies to all 208 tools at once — no per-tool styling drift.

---

## 5. Privacy architecture (verified, not just claimed)

* Files are read with `File`/`FileReader`/`arrayBuffer()` into page memory.
* Processing uses `Canvas`, WebAssembly (`heic2any`), `pdfjs-dist`, `pdf-lib`, Web Audio, `MediaRecorder`, `jszip` and pure JavaScript.
* Downloads are produced with `Blob` + `URL.createObjectURL`. Object URLs are revoked on unmount and on clear.
* No `fetch`/`XMLHttpRequest`/`FormData` call in the codebase sends file data. The only network requests are for the page's own static assets.
* The microphone is opened only when the visitor presses “Start recording” in the voice recorder, and the stream is closed when recording stops.
* No filenames or file contents are placed in analytics events — analytics is not enabled at all in this release (see §7).
* The only storage written is `paktel-consent` in `localStorage` (the consent choice).

See `docs/QA-REPORT.md` for the network-inspection procedure and results, and the in-site guide `/guides/browser-based-conversion-privacy/` for the visitor-facing explanation.

---

## 6. SEO implementation

* 245 prerendered HTML routes with crawler-visible content (no JavaScript required).
* 208 tool pages, each with unique `<title>`, meta description, H1 and long-form content
  (introduction, how it works, when to use it, limits, privacy, FAQs, related tools).
* Titles capped at 65 characters and descriptions at 158 by the generator, enforced by `scripts/check-links.mjs`.
* One `<h1>` per page; semantic `header`/`nav`/`main`/`footer`/`article`/`section`.
* Canonical URL on every page, absolute and slash-normalised.
* Breadcrumb navigation plus `BreadcrumbList` structured data written into the static HTML; `SoftwareApplication` on tool pages; `WebSite` + `Organization` on the homepage; `Article` on guides.
* `sitemap.xml` generated from the same route table as the pages, so it cannot drift.
* `robots.txt` allows everything and points to the sitemap; `/404/` and the offline fallback `/offline/` are `noindex` and absent from the sitemap.
* Internal linking: every tool links to its category, related tools, relevant guides, privacy policy and the verification guide. Category pages list every tool in the category and are filterable in the browser.

`docs/SEO.md` covers keyword research, search intent, content standards and the post-launch workflow.

---

## 7. Advertising and analytics (inactive by design)

Nothing third-party is loaded in this release. To activate later:

1. **AdSense** — add the publisher ID to `SITE.adsensePublisherId` in `src/data/site.ts`, add the AdSense script tag to `index.html`, then publish `ads.txt` with the exact line AdSense provides (see `public/ads.txt`). `AdSlot` renders only when a publisher ID exists **and** the visitor granted optional consent.
2. **GA4** — add the measurement ID to `SITE.gaMeasurementId`, load gtag only after consent, and keep event parameters free of filenames and file contents.
3. **Consent** — `ConsentBanner` stores `granted`/`denied` in `localStorage` under `paktel-consent`. Ad and analytics loaders must check that value. For EEA/UK traffic consider replacing this banner with a Google-certified CMP (see `docs/OWNER-ACTIONS.md`).

No publisher ID, measurement ID or ads.txt seller record has been invented.

---

## 8. Deployment (Cloudflare Pages)

Full instructions in `docs/DEPLOYMENT.md`. Short version:

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 20 or 22 |
| Environment variables | none required |

`public/_headers` applies CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and immutable asset caching. `public/_redirects` normalises missing trailing slashes and redirects legacy telecom URLs to the homepage.

The CSP includes `media-src 'self' blob:` and `worker-src 'self' blob:` so recorded audio, generated video and the PDF.js worker function correctly.

---

## 9. Documentation index

| File | Contents |
| --- | --- |
| `docs/SEO.md` | Keyword research, on-page rules, structured data, internal linking, post-launch workflow |
| `docs/DEPLOYMENT.md` | Cloudflare Pages setup, DNS, headers, caching, rollback, backup |
| `docs/QA-REPORT.md` | Functional, privacy, SEO, accessibility and AdSense readiness results |
| `docs/OWNER-ACTIONS.md` | The short list of things only the site owner can do |
| `docs/DEV-LOG.md` | Phase-by-phase development log |

---

## 10. Known limitations

* **Browser support for HEIC** comes from a WebAssembly decoder; corrupted or unusual HEIC variants are reported, not guessed at.
* **AVIF and WebP encoding** depend on the browser. Chrome and Edge can encode both; Safari and Firefox may fall back to the closest supported format with a clear message.
* **PDF compression** cannot shrink already-optimised or text-only PDFs. Image mode rasterises pages, so text stops being selectable; the UI says so before you run it.
* **PDF text annotation** uses the built-in Helvetica font, so Urdu, Arabic and emoji are rejected rather than producing broken glyphs.
* **Audio and video processing** run in the browser tab. Video re-encoding is real time (a two-minute clip takes about two minutes), and codecs a browser cannot decode (some AVI/MKV) are refused with an explanation.
* **Target file sizes** are goals. When a size is unreachable without destroying the image, the closest practical result is returned and the shortfall is explained.
* **YAML support** covers the common subset (mappings, sequences, scalars, comments). Anchors, tags and merge keys are not implemented; the Converters page says so.
* **Pakistan tax/utility figures** are transcribed from public summaries of the Finance Act and S.R.O. 279(I)/2026, reviewed 30 December 2026. They must be re-checked after each budget/NEPRA notification.
* **Very large files** are limited by device memory, not by any server quota.
* **Automated browser testing** could not be run in the build environment (no Chromium download). Functional coverage comes from prerender smoke tests, 17 logic tests and the manual procedures documented in the QA report — including the microphone, MediaRecorder and Web Audio paths, which require a real browser and user permission.
