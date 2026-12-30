# Pak-Tel Digital Tools

Free, privacy-first browser utilities for **https://pak-tel.com/** — 24 working tools, original guides, technical SEO, and a ready-to-activate advertising framework.

Every file operation (image conversion, resizing, PDF merging, compression) happens **inside the visitor's browser**. There is no upload endpoint anywhere in this project, and no server-side component to deploy.

---

## 1. Stack

| Concern | Choice | Why |
| --- | --- | --- |
| UI | React 19 + TypeScript | Component reuse, strict typing on file-handling code |
| Build | Vite 8 | Fast HMR, code splitting, static output |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) | Small CSS, consistent design tokens |
| Icons | lucide-react (explicit registry) | Only the ~28 icons used are bundled |
| Routing | react-router-dom 7 | Real URLs for every tool |
| Images | Canvas API, WebAssembly HEIC decoder (`heic2any`) | No server; `heic2any` is loaded only on the HEIC page |
| PDF read | `pdfjs-dist` (PDF.js) | Rendering pages to canvas; lazy-loaded |
| PDF write | `pdf-lib` | Merge, split, rotate, images→PDF; lazy-loaded |
| ZIP | `jszip` | Batch downloads; loaded on demand |
| QR | `qrcode` | Client-side QR encoding |
| Hosting | Cloudflare Pages (static) | Free tier, global CDN, custom headers |

**No paid service, database, backend, user account or authentication is used or required.**

Heavy libraries are exported as separate chunks and imported dynamically:
`heic2any` (~345 kB gzip) only when a HEIC file is converted, `pdfjs-dist` (~134 kB gzip) only on PDF-reading tools, `pdf-lib` (~175 kB gzip) only on PDF-writing tools.

---

## 2. Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + client build + SSR build + prerender + sitemap
npm run preview    # serve the built output
npm test           # pure-logic tests (date maths, Pakistan tax slabs)
npm run lint       # oxlint
npm run audit:links # static QA over dist/ (links, canonicals, titles, orphans, sitemap)
```

`npm run build` runs three stages:

1. `tsc -b` — typecheck (fails the build on any type error).
2. `vite build` — client bundle into `dist/`.
3. `vite build --ssr src/entry-server.tsx` — SSR bundle in `dist-ssr/`.
4. `node scripts/prerender.mjs` — renders all 44 routes to static HTML, injects per-route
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
  favicon.svg

scripts/
  build.sh            # client + SSR + prerender pipeline
  prerender.mjs       # static HTML generation, head tags, sitemap, 404
  check-links.mjs     # QA: links, canonicals, unique titles, orphans, sitemap
  test-logic.mjs      # logic tests for date maths and tax slabs

src/
  components/
    layout/           # Header (nav + search dialog), Footer, Layout
    seo/Seo.tsx       # client-side head management (mirrors the build-time head)
    tools/            # FileDropzone, ToolLayout, PrivacyNote, shared UI
    ui/               # Button, Icon registry, ToolCard, FAQ, Breadcrumbs, Section
    ads/AdSlot.tsx    # consent-gated, renders nothing until a real ID exists
    consent/          # ConsentBanner (essential vs optional)
  data/               # tool registry, route metadata, guides, per-tool content
  lib/utils.ts        # byte formatting, downloads, canvas encoding, errors
  tools/
    image/            # HEIC, resizer, compressor, format converter, passport photo
    pdf/              # compressor, JPG→PDF, merge, split, rotate, PDF→JPG
    text/             # counters, JSON, case, QR
    calc/             # date maths, age, percentage, duration, PK tax/zakat/electricity
  pages/              # home, category, tool, guides, legal
  types/              # ambient module declarations
```

---

## 4. Privacy architecture (verified, not just claimed)

* Files are read with `File`/`FileReader`/`arrayBuffer()` into page memory.
* Processing uses `Canvas`, `OffscreenCanvas` (where available), WebAssembly (`heic2any`), `pdfjs-dist` and `pdf-lib`.
* Downloads are produced with `Blob` + `URL.createObjectURL`. Object URLs are revoked on unmount and on clear.
* No `fetch`/`XMLHttpRequest`/`FormData` call in the codebase sends file data. The only network requests are for the page's own static assets.
* No filenames or file contents are placed in analytics events — analytics is not enabled at all in this release (see §6).
* The only storage written is `paktel-consent` in `localStorage` (the consent choice).

See `docs/QA-REPORT.md` for the network-inspection procedure and results, and the in-site guide `/guides/browser-based-conversion-privacy/` for the visitor-facing explanation.

---

## 5. SEO implementation

* 44 prerendered HTML routes with crawler-visible content (no JavaScript required).
* Unique titles and descriptions on every page (enforced by `scripts/check-links.mjs`).
* One `<h1>` per page; semantic `header`/`nav`/`main`/`footer`/`article`/`section`.
* Canonical URL on every page, absolute and slash-normalised.
* Breadcrumb navigation plus `BreadcrumbList` structured data; `SoftwareApplication` on tool pages; `WebSite` on the homepage.
* `sitemap.xml` generated from the same route table as the pages, so it cannot drift.
* `robots.txt` allows everything and points to the sitemap; `/404/` is `noindex`.
* Internal linking: every tool links to its category, related tools, relevant guides, privacy policy and the verification guide. Category pages link to every tool in the category.
* No fabricated ratings, reviews, prices or statistics in structured data.

`docs/SEO.md` covers keyword research, search intent, content standards and the post-launch workflow.

---

## 6. Advertising and analytics (inactive by design)

Nothing third-party is loaded in this release. To activate later:

1. **AdSense** — add the publisher ID to `SITE.adsensePublisherId` in `src/data/site.ts`, add the AdSense script tag to `index.html`, then publish `ads.txt` with the exact line AdSense provides (see `public/ads.txt`). `AdSlot` renders only when a publisher ID exists **and** the visitor granted optional consent.
2. **GA4** — add the measurement ID to `SITE.gaMeasurementId`, load gtag only after consent, and keep event parameters free of filenames and file contents.
3. **Consent** — `ConsentBanner` stores `granted`/`denied` in `localStorage` under `paktel-consent`. Ad and analytics loaders must check that value. For EEA/UK traffic consider replacing this banner with a Google-certified CMP (see `docs/OWNER-ACTIONS.md`).

No publisher ID, measurement ID or ads.txt seller record has been invented.

---

## 7. Deployment (Cloudflare Pages)

Full instructions in `docs/DEPLOYMENT.md`. Short version:

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 20 or 22 |
| Environment variables | none required |

`public/_headers` applies CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and immutable asset caching. `public/_redirects` normalises missing trailing slashes and redirects legacy telecom URLs to the homepage.

---

## 8. Documentation index

| File | Contents |
| --- | --- |
| `docs/SEO.md` | Keyword research, on-page rules, structured data, internal linking, post-launch workflow |
| `docs/DEPLOYMENT.md` | Cloudflare Pages setup, DNS, headers, caching, rollback, backup |
| `docs/QA-REPORT.md` | Functional, privacy, SEO, accessibility and AdSense readiness results |
| `docs/OWNER-ACTIONS.md` | The short list of things only the site owner can do |
| `docs/DEV-LOG.md` | Phase-by-phase development log |

---

## 9. Known limitations

* **Browser support for HEIC** comes from a WebAssembly decoder; corrupted or unusual HEIC variants are reported, not guessed at.
* **Browser support for WebP/AVIF** depends on the browser (all current browsers support WebP; AVIF is decode-only when encoding).
* **PDF compression** cannot shrink already-optimised or text-only PDFs. Image mode rasterises pages, so text stops being selectable; the UI says so before you run it.
* **Target file sizes** are goals. When a size is unreachable without destroying the image, the closest practical result is returned and the shortfall is explained.
* **Pakistan tax/utility figures** are transcribed from public summaries of the Finance Act and S.R.O. 279(I)/2026, reviewed 30 December 2026. They must be re-checked after each budget/NEPRA notification.
* **Very large files** are limited by device memory, not by any server quota.
* **Automated browser testing** could not be run in the build environment (no Chromium download); functional coverage is achieved through prerender smoke tests, logic tests and manual procedures documented in the QA report.
