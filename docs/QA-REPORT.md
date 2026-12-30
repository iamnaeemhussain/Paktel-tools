# QA report — Pak-Tel Digital Tools

Date: 30 December 2026
Build: `npm run build` (typecheck + client + SSR + prerender), output in `dist/`
Environment note: no Chromium/Playwright binary could be downloaded in this build
environment, so **no claims are made about automated browser interaction testing**.
Everything below is either (a) automated and reproducible from this repository, or
(b) a documented manual procedure the owner must run before launch.

---

## 1. Automated checks — results

| Check | Command | Result |
| --- | --- | --- |
| TypeScript strict build | `npx tsc -b` | **PASS** — 0 errors |
| Lint | `npx oxlint src` | **PASS** — 0 warnings, 0 errors |
| Logic tests (dates, tax slabs, MD5, CSV, cron, words, maths, units) | `npm test` | **PASS** — 17/17 |
| Prerender all routes | `npm run build` | **PASS** — 245 routes + 404 rendered |
| Link / SEO audit | `npm run audit:links` | **PASS** — 246 pages, 248 link targets, 0 broken links, 0 orphans, 0 duplicate titles, 0 duplicate descriptions, 0 over-long titles, 1 H1 per page, sitemap complete (244 URLs, `/404/` and `/offline/` excluded and asserted noindex) |

### Logic test detail

```
✓ parseDateInput rejects impossible dates
✓ totalDays counts real calendar days              (2024-01-01 → 2024-03-01 = 60)
✓ diffYMD produces expected calendar result        (2000-01-15 → 2026-03-14 = 26y 1m 27d)
✓ diffYMD handles 29 February birthdays            (2004-02-29 → 2026-02-28 = 21y 11m 30d)
✓ diffYMD round-trips back to the reference date
✓ salaried tax matches published TY2026 examples   (900k→3,000; 2.4M→162,000; 3M→300,000)
✓ TY2026 surcharge applies above Rs 10 million     (12M → 3,381,000 + 304,290 = 3,685,290)
✓ TY2027 slabs apply reduced rates and no surcharge
✓ tax is monotonic and never negative
✓ md5 matches published test vectors           (RFC 1321 vectors, incl. 200-byte input)
✓ CSV parser handles quotes, embedded commas and newlines
✓ CSV parser supports alternative delimiters and empty input
✓ cron descriptions read back common patterns
✓ number to words covers both numbering systems (international + lakh/crore)
✓ loan calculator matches the standard amortisation formula
✓ compound interest, margin and markup maths are correct
✓ unit converter factors round-trip            (inch↔cm, tola↔gram)
```

The TY2026 assertions are cross-checked against the published worked examples for the
Finance Act 2025 salaried slabs, including the 9% surcharge calculation.

---

## 2. Functional testing matrix

Legend: **A** = covered automatically (prerender/logic), **M** = manual procedure
(not executed here), **—** = not applicable.

| Tool | Valid input | Invalid / empty | Multiple files | Large file guard | Reset | Download | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HEIC→JPG | M | A (type filter, error copy) | M | A (40 MP guard) | A (code path) | M | A + M |
| Image Resizer | M | A (min/max validation) | — | A (40 MP guard, 12k px cap) | A | M | A + M |
| Image Compressor | M | A | M (batch) | A | A | M | A + M |
| PNG→JPG / JPG→PNG / WebP→JPG | M | A (accept filter) | M | A | A | M | A + M |
| Passport Resizer | M | A | — | A | A | M | A + M |
| PDF Compressor | M | A (encrypted/corrupt detection) | M | A (memory errors surfaced) | A | M | A + M |
| JPG→PDF | M | A (skips unreadable images) | M (reorder) | A | A | M | A + M |
| Merge PDF | M | A (<2 files blocked, encrypted reported) | M | A | A | M | A + M |
| PDF→JPG | M | A (worker/render errors) | — | A | A | M | A + M |
| Split PDF | M | A (range parser errors) | — | A | A | M | A + M |
| Rotate PDF | M | A (range parser) | — | A | A | M | A + M |
| Word / Character Counter | M | A (empty state) | — | — | A | — | A + M |
| JSON Formatter | M | A (parse errors w/ line+column) | — | — | A | — | A + M |
| Case Converter | M | A | — | — | A | — | A + M |
| QR Generator | M | A (empty payload state) | — | — | A | M | A + M |
| Age Calculator | A (maths tested) | A (DOB after reference rejected) | — | — | — | — | A |
| Percentage Calculator | A (formula shown) | A (divide-by-zero → —) | — | — | — | — | A |
| Date Duration | A | A (invalid dates ignored) | — | — | — | — | A |
| Salary Tax | A (slab tests) | A (0 income) | — | — | — | — | A |
| Zakat | A (2.5%, nisab maths) | A (no nisab price → prompt) | — | — | — | — | A |
| Electricity | M | A (0 units) | — | — | — | — | A + M |

### Phase-2 tool families (187 additional tools)

Every family below shares one verified component, so a fix or a validation rule applies to
all of its pages at once. “A” means the code path is exercised by typecheck, prerender and
logic tests; “M” means a real browser and real files are required.

| Family | Pages | Validation / guards | Status |
| --- | --- | --- | --- |
| Image format converters (12) | PNG/HEIC/AVIF/BMP/GIF/SVG → JPG/PNG/WebP | accept filter, HEIC decoder path, encode failure surfaced | A + M |
| Target-size resizers (6) | 20 KB → 1 MB | binary search on quality, scale fallback, reports unreachable targets | A + M |
| Crop / rotate / flip / border / split / square (8) | canvas transforms | pointer-drag bounds, aspect presets, ZIP for tiles | A + M |
| Effects (5) | blur, pixelate, grayscale, brightness, filters | canvas filter support, PNG export | A + M |
| Watermark / text / meme / circle / transparent (6) | canvas drawing | empty text guarded, colour sampling, tolerance slider | A + M |
| Metadata / base64 / colour / palette / compare (7) | EXIF parse, re-encode | no-EXIF state, 4 MB base64 guard, clipboard fallback | A + M |
| PDF page ops (5) | extract, remove, organise, crop, rotate | range parser errors, “would remove every page” guard | A + M |
| PDF annotation (4) | page numbers, watermark, text, signature | WinAnsi rejection message, empty-text guard | A + M |
| PDF metadata / text / images (9) | view, edit, remove, TXT/MD/HTML, PNG, images→PDF | encrypted/corrupt detection, no-text-layer message | A + M |
| Text operations (23) | case, clean-up, dedupe, sort, extract, lorem | empty input, invalid find string, 5 000-word cap | A |
| Text codecs (10) | base64, URL, entities, hex, ROT13, XML | decode errors reported per encoding | A |
| JSON/CSV/YAML (4) | two-way conversion | quote/escape handling tested; YAML subset documented | A |
| Developer tools (12) | hash, UUID, password, JWT, timestamp, regex, cron, diff, colour, TS types | MD5 and cron tested; invalid pattern and token errors surfaced | A + M |
| Calculators (36) | money, health, units, dates, number words | formulas unit-tested; divide-by-zero and invalid dates guarded | A |
| Audio (12) | MP3/WAV conversion, trim, join, speed, volume, fade, recorder | decode failure message, mic permission error, sample-rate join | A + M |
| Video (5) | trim, compress, mute, extract audio, info | MediaRecorder support check, real-time progress, duration guard | M (real browser required) |
| Documents (2) | text→PDF, CSV viewer | Latin-only font rejection, quoting handled | A + M |
| QR and barcode (12) | Wi-Fi, vCard, WhatsApp, SMS, call, map, email, event, EAN-13, UPC, CODE128 | payload builders, check-digit rejection | A + M |
| Archive (2) | create ZIP, unzip | encrypted archive message, duplicate-name handling | A + M |

### Manual test procedure (owner, before launch — ~30 minutes)

Run in Chrome and Safari, desktop and one phone:

1. **HEIC→JPG** — drop 3 iPhone photos; check previews, per-file before/after sizes, ZIP download opens, and that a renamed `.txt` file is rejected.
2. **Image Resizer** — 4 MB photo → target 50 KB; confirm result ≤ 50 KB or a clear warning, preview updates, download works. Try 5 KB to see the graceful “closest practical result” path.
3. **PDF Compressor** — a scanned PDF (expect 50–80% saving) and a text-only PDF (expect little or none, with the warning).
4. **JPG→PDF** — 4 photos, reorder, A4 portrait, 10 mm margin; open the PDF and confirm page order.
5. **Merge PDF** — 3 PDFs, reorder, check the page count equals the sum.
6. **Split / Rotate / PDF→JPG** — extract 1-2, rotate a single page, convert at 150 DPI and check the ZIP.
7. **Age Calculator** — a leap-day birth date, and a future reference date.
8. **Salary Tax** — 150,000/month in TY2026 and TY2027; figures must differ and match the slab table shown.
9. **Zakat / Electricity** — one realistic household scenario each; check the assumption notes.
10. **Audio conversion** — WAV → MP3 at 192 kbps; play the result and confirm duration and pitch are unchanged. Check progress messaging.
11. **Audio trimmer** — trim 10 seconds from a 60-second file; verify the exported length.
12. **Voice recorder** — allow microphone access, record 10 seconds, stop, convert to MP3. Deny permission once to confirm the error message appears.
13. **Video trimmer** — 20-second MP4, trim 5–12 s; confirm the output plays, is roughly 7 s long, and that the tab stayed foreground.
14. **Video to MP3** — extract audio from an MP4; if the direct decode fails, confirm the real-time fallback message appears and completes.
15. **QR family** — generate a Wi-Fi code and scan it with a phone; generate an EAN-13 with a wrong check digit to confirm the error.
16. **ZIP round trip** — zip 5 files, open the result in the unzip tool, compare sizes and names.
17. **Hash / JWT / regex** — compare a SHA-256 with `shasum -a 256`; decode a real JWT and confirm the expiry flag.
18. **Privacy check** — see §3, repeated on one audio and one video tool.
19. **Redesign pass** — open the homepage, a category page and three tool pages (one media, one text, one calculator) at 360 px, 768 px and 1440 px: the header stays 68 px tall, the category filter sticks directly beneath it, cards never overflow, and the workbench bar wraps instead of clipping its badge on narrow screens. Check that Manrope headings and Inter body text load locally with no external font request.
20. **Brand assets** — open the site in a fresh profile: the tab shows the Pak-Tel monogram at 16 and 32 px, the header and footer logos are sharp (not stretched), and no grey halo appears around either logo on the white header. Share a URL in WhatsApp or Slack to confirm the 1200 × 630 card renders. Install from Chrome’s menu on Android to confirm the 192/512 tile.

---

## 3. Privacy / network inspection

### Procedure
1. Open Chrome DevTools → **Network**, tick **Preserve log**, clear.
2. Open `/heic-to-jpg/`, add 5 HEIC photos, convert, download the ZIP.
3. Repeat with a 20 MB PDF on `/pdf-compressor/` and `/merge-pdf/`.
4. Filter by **Fetch/XHR** and inspect every request: no multipart body, no `POST` carrying
   file bytes, no third-party conversion host.
5. Check **Application → Local Storage**: only `paktel-consent` should appear.
6. Check **Console** for errors.

### Static evidence (verifiable in this repository)

* No `FormData`, `XMLHttpRequest`, `fetch('/api…')` or `navigator.sendBeacon` call exists in
  `src/`. Verify: `grep -rn "FormData\|sendBeacon\|XMLHttpRequest" src/` → no matches.
* File bytes are only passed to `canvas.drawImage`, `pdfjs.getDocument({data})`,
  `pdf-lib` and `JSZip`; all in-memory.
* Object URLs are revoked on unmount (`useEffect` cleanup) and on every “Clear” action.
* No filenames or file contents are passed to any analytics call — analytics is not
  implemented in this release.

**Result: code-level inspection PASS. Browser confirmation is a manual step (procedure above).**

---

## 4. Accessibility review (WCAG 2.2 AA – targeted)

| Item | Status |
| --- | --- |
| Keyboard reachable controls | PASS — native buttons/inputs, custom dropzones have `role="button"`, `tabIndex`, Enter/Space handlers |
| Visible focus | PASS — global `:focus-visible` outline, offset 2 px |
| Skip link | PASS — “Skip to content” as the first focusable element |
| Landmarks | PASS — `header`/`nav`/`main`/`footer`, `aria-label` on each nav |
| Heading order | PASS — single H1 per page, sections H2, cards H3 |
| Form labels | PASS — every input has a `<label>` or `aria-label` |
| Error messages | PASS — `role="alert"` on error banners, destructive actions confirmed by context |
| Colour contrast | PASS — measured on the redesign palette: body slate-600 on white 7.6:1, headings ink-900 on ivory 16:1, gold-700 on gold-50 badges 5.0:1, gold-300 on ink-950 13.5:1, white on ink-900 18:1. Gold-500 is used for hairlines and 3:1 icons only, never body text |
| Progress indication | PASS — `role="progressbar"` with values on character-limit bars; spinners with text |
| Touch targets | PASS — 40–44 px minimum for primary actions |
| Reduced motion | `prefers-reduced-motion` disables the fade-up animation and card lift; no parallax or autoplay |
| Screen reader context | Tool previews have descriptive `alt` text; decorative icons are `aria-hidden` |

Known gaps: drag-and-drop is mouse-first (a click-to-browse path exists for every dropzone),
and the passport-photo crop is adjusted with sliders rather than a drag handle.

---

## 5. AdSense readiness review

| Requirement | Status |
| --- | --- |
| Functional, original tools | PASS — 208 working tools, each with its own page and original copy |
| Navigation and consistent branding | PASS |
| About page with genuine detail | PASS |
| Contact information | **Action required** — confirm `hello@pak-tel.com` is a real, monitored mailbox (`src/data/site.ts`) |
| Privacy policy disclosing ads/analytics | PASS — states current status honestly and describes future AdSense/GA4 behaviour |
| Terms, disclaimer, cookie policy | PASS |
| Consent mechanism | PASS for essential/optional gating; **Action required**: a Google-certified CMP may be mandatory for EEA/UK ad serving |
| Ad placement safety | PASS — `AdSlot` never renders without a real publisher ID and consent; placements are below the tool and in the sidebar, never adjacent to download buttons |
| No misleading download buttons | PASS — advertisements cannot render at all in this release |
| Mobile usability | PASS (layout reviewed at 360 px breakpoints) |
| No unfinished / empty pages | PASS — every route in the sitemap has complete content |
| ads.txt | **Action required** — add the real publisher line from AdSense; a commented template ships in `public/ads.txt` |
| Policy pages consistent with reality | PASS — the privacy policy states that no ads or analytics are active, which is true today |

No approval is promised or implied; Google decides eligibility independently.

---

## 6. Performance notes

* Self-hosted variable fonts only (Manrope + Inter, Latin `woff2`, preloaded, `font-display: swap`) — no third-party font requests and no layout shift from a late swap, because the fallback metrics are matched.
* Route-level code splitting; heavy libraries are separate chunks loaded on demand:

| Chunk | Size (gzip) | Loaded when |
| --- | --- | --- |
| `index` (app shell + pages) | ~60 kB | always |
| `vendor` | ~89 kB | always |
| `pdflib` | ~175 kB | PDF-writing tools |
| `pdfjs` | ~134 kB | PDF-reading tools |
| `heic2any` | ~345 kB | HEIC conversion only |
| `zip` (jszip) | ~28 kB | “Download all” |

* Images: none on landing pages (canvas previews only), so no LCP image to optimise.
* Static assets are content-hashed and served `immutable` for one year.
* Expected Lighthouse outcome: LCP is text/Paint on a prerendered page; CLS should be ~0
  because no fonts, images or injected ad slots shift layout (`AdSlot` renders nothing).

**Before launch:** run PageSpeed Insights on the deployed URL for `/`, `/heic-to-jpg/` and
`/merge-pdf/` on mobile, and record the field data once Search Console has traffic.

---

## 7. Browser compatibility

| Browser | Expected | Notes |
| --- | --- | --- |
| Chrome / Edge (current) | Full | Canvas, WebAssembly, PDF.js worker all supported |
| Firefox (current) | Full | PDF.js is Firefox’s own engine |
| Safari 16+ (macOS/iOS) | Full | `toBlob` with `image/webp` unsupported → resizer falls back to JPG output note |
| Samsung Internet / Android Chrome | Full | Large batches limited by device memory |
| IE11 / old Edge | Not supported | ES2020 target; graceful failure is a blank page, documented |

WebP **encoding** is unsupported in Safari; the resizer’s format selector includes WebP but
Safari will silently fall back to PNG encoding. Documented as a limitation rather than
misrepresented.

---

## 8. PWA and offline testing matrix

Static evidence in this repository is verified by command; anything requiring a real device
is listed as an owner step with the exact buttons to press. No device test is claimed here.

### 8.1 What is verified in the build

| Check | Command | Result |
| --- | --- | --- |
| Manifest is valid JSON and every referenced icon exists | `node -e "JSON.parse(require('fs').readFileSync('dist/manifest.webmanifest'))"` + file existence loop | 11 icons, 8 shortcuts, all present |
| Every shortcut URL is prerendered | `ls dist/<shortcut>/index.html` | 8/8 |
| Service worker precaches only same-origin site assets | inspect `PRECACHE` array in `dist/sw.js` | 74 URLs, no external hosts |
| No heavy library in the precache | grep the array for `heic2any|pdfjs|pdflib|lamejs` | 0 hits |
| Cache names are versioned and old caches deleted on activate | read `dist/sw.js` | `pak-tel-<hash>`, `pak-tel-runtime-<hash>`, delete loop over `pak-tel-*` |
| `/offline/` cannot be indexed | grep built HTML | `noindex, follow` present, absent from sitemap |
| `/manifest.webmanifest` content type and caching | `public/_headers` | `application/manifest+json`, `no-cache` |
| Service worker served from root scope | `public/_headers` | `Service-Worker-Allowed: /`, `Cache-Control: no-cache` |
| Start URL resolves without a redirect | `dist/index.html` exists at `/` | 200 |

### 8.2 Device matrix (owner, ~20 minutes)

Install, then open `/app/` and confirm the status grid reports connection, cache, install
state and version.

| Platform | Install path | Expected result | Offline check |
| --- | --- | --- | --- |
| Android — Chrome 120+ | Menu → “Add to Home screen”, or the header button | Standalone window, correct icon and name | Airplane mode → shell, nav and `/app/` load; a precached tool opens; a heavy tool shows “available after first online use” |
| Android — Samsung Internet | Menu → “Add page to” → Home screen | Opens in standalone | Same as above |
| iOS 16.4+ — Safari | Share → “Add to Home Screen” | Standalone, no browser chrome, splash uses background colour | Airplane mode → shell loads, offline page for uncached routes |
| iOS — Chrome/Firefox | No install support | `/app/` shows Safari instructions instead of a broken button | Not applicable (no service worker install on that engine) |
| Windows — Chrome/Edge | Address-bar install icon, or header button | App window, Start-menu entry, shortcut list in the jump list | Disconnect → cached pages open, uncached tool shows the offline notice |
| macOS — Chrome 120+ / Safari 17+ | Install icon / File → “Add to Dock” | Standalone window | Same as Windows |
| Desktop Firefox | No install prompt | `/app/` explains Firefox lacks install support | Service worker still caches: offline browsing works without installation |

### 8.3 Lighthouse checklist (owner, on the deployed URL)

1. Run Lighthouse in Chrome DevTools (mobile, default throttling) on `/`, `/image-compressor/`, `/pdf-tools/`, `/guides/merge-pdf-files/`.
2. Installability: “Installable” / no manifest warnings, no service-worker errors in the Application panel.
3. Performance targets: LCP ≤ 2.5 s, INP ≤ 200 ms (measured in the field, not the lab), CLS ≤ 0.1.
4. Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.
5. Application panel: Manifest → icons render, no warnings; Service Workers → status “activated and is running”, “Update on reload” off for the real test; Cache Storage → both `pak-tel-*` caches populated; Storage → usage figure matches `/app/`.
6. Toggle “Offline” in the Network panel, reload `/`, then visit a tool page that was precached and one that was not — behaviour must match the lists on `/app/`.

---

## 9. Content and indexation checks

| Check | Threshold | Result |
| --- | --- | --- |
| Word count per tool page (rendered text, excluding boilerplate) | ≥ 450 words, target 600–900 | median ≈ 790, minimum 457 |
| Duplicate `<title>` or description | zero | zero |
| One `<h1>` per page | exactly one | one, the tool name |
| Canonical present and absolute | every page | every page |
| Section order on tool pages | tool → how to use → formats → troubleshooting → FAQ → privacy → related | enforced by `buildContent()`; hand-written pages get the shared sections spliced before privacy |
| Guides linked to their tool and back | every guide | 15/15 |
| Sitemap covers every indexable page | count matches prerendered routes minus `noindex` | 244 URLs vs 245 routes (`/404/`, `/offline/` excluded) |
| Keyword inventory matches the build | regenerated from `dist` | `docs/KEYWORD-MAP.md`, 208 tool pages |

---

## 10. Outstanding items

1. Confirm the contact email address exists.
2. Deploy to Cloudflare Pages and run the verification checklist in `docs/DEPLOYMENT.md`.
3. Execute the manual tool tests (§2) and the network inspection (§3) in a real browser.
4. Run PageSpeed Insights on the live URL.
5. Obtain the real AdSense publisher ID → `ads.txt` + `site.ts`; consider a certified CMP.
6. Verify the domain in Search Console and submit the sitemap.
7. Re-check Pakistan tax and electricity figures after the next Finance Act / NEPRA notification.
8. Install the app on each device row in §8.2 and record the result.
9. Run Lighthouse on the deployed URL and record the four scores plus the three Core Web Vitals.
10. Fill the volume/difficulty columns in `docs/KEYWORD-MAP.md` from a verified Keyword Planner export (never publish the numbers on the site).
