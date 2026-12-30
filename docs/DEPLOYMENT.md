# Deployment — Cloudflare (Workers static assets)

The build output is a static directory. There is no server code, database, environment
variable or secret to configure.

The project deploys with `npx wrangler deploy` as an **assets-only Worker**: Cloudflare
serves the files in `dist/` and never runs a script at request time. The commit-time
`wrangler.jsonc` is what makes that true — see §1.

---

## 1. First-time setup

1. Push this repository to GitHub (branch `main`).
2. In the Cloudflare dashboard: **Workers & Pages → Create → Workers → Connect to Git**
   (a Pages project works too — the build is identical, only §1.1 differs).
3. Select the repository and configure:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | `None` (avoid the Vite preset — it changes build output paths) |
| Deploy command | `npx wrangler deploy` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 22 (`NODE_VERSION=22`; `.nvmrc` pins the same) |
| Environment variables | none required — do **not** set `NODE_ENV=production` |

4. Deploy. The first build takes a couple of minutes.

### 1.1 `wrangler.jsonc` is committed on purpose — do not delete it

`wrangler.jsonc` declares the deployment as prerendered static assets:

| Setting | Value | Why |
| --- | --- | --- |
| `assets.directory` | `./dist` | The whole prerendered site is uploaded; no Worker script. |
| `assets.not_found_handling` | `404-page` | Unknown URLs return the prerendered `404.html` **with a 404 status**. `single-page-application` would answer `200` with the homepage, which is a soft 404 and makes every typo'd URL indexable. |
| `assets.html_handling` | `auto-trailing-slash` | `/merge-pdf/` is served from `merge-pdf/index.html`; `/404.html` stays a file. |

**Without this file, `wrangler deploy` auto-configures the project.** It detects Vite,
installs `@cloudflare/vite-plugin`, rewrites `vite.config.ts` and re-runs `npm run build`
inside the build environment. That second build sends the SSR bundle through the plugin,
which emits `dist-ssr/assets/entry-server-<hash>.js` instead of
`dist-ssr/entry-server.js` — and the prerender step then died with:

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/opt/buildhome/repo/dist-ssr/entry-server.js'
imported from /opt/buildhome/repo/scripts/prerender.mjs
```

Two defences now exist, and both should stay:

1. `wrangler.jsonc` in the repository root, so auto-config never runs. (Verified with
   `npx wrangler deploy --dry-run`, which reads `dist` and exits without prompting.)
2. `scripts/prerender.mjs` resolves the SSR bundle by search (`dist-ssr/entry-server.js`,
   then `dist-ssr/entry-server*.js`, then `dist-ssr/assets/entry-server*.js`) and prints
   which file it used, so a future layout change cannot reproduce that stack trace.

The build also refuses to finish if `index.html`, `404.html`, `sitemap.xml`, `robots.txt`,
`manifest.webmanifest`, `sw.js`, `_headers`, `_redirects` or a spot-checked page is missing —
a half-written `dist` must never reach the deploy step. `scripts/preflight.mjs` checks the
Wrangler config before the build starts, and `scripts/build.sh` strips any
`wrangler.json`/`.assetsignore` a Vite-plugin build left in `dist` and fails if one remains.

### 1.2 “Retry deployment” rebuilds the commit that failed

A retried deployment rebuilds **the commit it originally ran on**, not the current head of
the branch. If a build failed on `d9ae990` and the fix landed later, retrying that deployment
produces the identical failure — same asset hashes, same 237-route prerender, no
`→ Verifying build output` line.

How to tell which commit a build used:

| Signal | Old build (pre-fix) | Current build |
| --- | --- | --- |
| Prerender line | `✓ Prerendered 237 routes + 404` | `✓ Prerendered 245 routes + 404` |
| Build steps | ends at `✓ Build complete` | adds `→ Verifying build output … 245 HTML pages` |
| Wrangler output | `Detected Project Settings` + `Proceed with setup?` | nothing — the committed config is used |

To deploy the fix: push any commit to `main` (or use **Deployments → … → Retry** on the
*newest* deployment, or **Create deployment** on `main`). A retry of an older deployment
never picks up later commits.

> `npm run build` runs the typecheck, both Vite builds, the prerender step, the sitemap
> generator — and **fails** on a type error. A red build should block a release.

---

## 2. Custom domain

1. Pages project → **Custom domains → Set up a domain** → `pak-tel.com`.
2. Add the `www` subdomain as well and set a redirect from `www` to the apex (or the
   reverse — pick one and be consistent with the canonicals, which use the apex).
3. Cloudflare creates the DNS records automatically when the zone is on Cloudflare.
4. Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites** (SSL/TLS → Edge Certificates).
5. Confirm `https://pak-tel.com/robots.txt` and `/sitemap.xml` return 200.

Canonical URLs in the HTML are absolute and use `https://pak-tel.com`, so the apex must be
the serving host to avoid canonical/alternate mismatches.

---

## 3. Headers, caching and redirects

`public/_headers` (copied to `dist/_headers`) sets:

* `Content-Security-Policy` — `default-src 'self'`; `object-src 'none'`; `frame-ancestors 'self'`;
  script/style limited to self plus the Google ad/analytics hosts that are pre-allowed for the
  future AdSense/GA4 integration; `worker-src 'self' blob:` and `child-src 'self' blob:` so the
  PDF.js worker and HEIC WebAssembly module can run.
* `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`,
  `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy` allowing `microphone=(self)` for the voice recorder while disabling camera,
  geolocation, payment and USB, `media-src 'self' blob: data:` so recorded audio and generated
  video play from blob URLs,
  `Strict-Transport-Security` with a one-year max-age.
* `/assets/*` → `Cache-Control: public, max-age=31536000, immutable` (hashed filenames).
* `/*.html` → `must-revalidate` so content updates are seen immediately.
* `/sw.js` → `Cache-Control: no-cache` plus `Service-Worker-Allowed: /`, so a new worker is
  picked up on the next visit instead of being pinned by the HTTP cache, and its scope
  stays the whole site.
* `/manifest.webmanifest` → `Content-Type: application/manifest+json`, `Cache-Control: no-cache`.

### Generated at build time — do not commit or hand-edit

| File | Produced by | Notes |
| --- | --- | --- |
| `dist/sw.js` | `scripts/build-sw.mjs` (template: `scripts/sw-template.js`) | Precache list and version hash come from the build. Running `npm run build` always rewrites it. |
| `dist/manifest.webmanifest` | copied from `public/manifest.webmanifest` | Static, but only meaningful when served from the site root. |

Both files must be served **from the root path** (`/sw.js`, `/manifest.webmanifest`). A
service worker under `/assets/` would only control that directory, and a manifest on a
sub-path breaks `start_url` and install scope.

The worker's cache names embed a hash of `index.html` and the precache URL list
(`pak-tel-<hash>`). A deploy that changes any precached asset produces a new hash, the new
worker installs, and the previous caches are deleted on activation. Because installation
waits for user confirmation (`SKIP_WAITING` message), an open tab is never swapped
underneath the user mid-task — the “A new version of Pak-Tel Tools is available” notice
asks them to reload when convenient.

Cache invalidation you may need after deploying:

* **A release looks stale on your own machine:** DevTools → Application → Service Workers →
  “Update”, or “Unregister”, then hard-reload.
* **A rollback:** deploy the previous commit. The old worker's hash differs from the new
  one, so the new worker installs and deletes the caches from the version you rolled back
  from. Cached *runtime* assets (heavy tool libraries) are refetched on demand.
* **Never** add `Cache-Control: immutable` to `sw.js` — the browser would keep serving an
  old worker for a year.

`public/_redirects`:

* Adds the trailing slash to every canonical path (301) so `/merge-pdf` cannot become a
  duplicate of `/merge-pdf/`.
* Sends retired telecom URLs (`/esim/*`, `/roaming*`, `/packages*`) to the homepage with a 301.

> **CSP note:** `'unsafe-inline'` is present for scripts because AdSense and the inline
> JSON-LD blocks require it. If you later remove AdSense, tighten this to a hash-based policy.

---

## 4. Verification after deploy

```bash
# Pages exist and return 200
for p in / /image-tools/ /heic-to-jpg/ /pdf-compressor/ /age-calculator/ \
         /pk/salary-tax-calculator/ /guides/ /about/ /privacy-policy/ /app/ /offline/ \
         /sw.js /manifest.webmanifest /404/; do
  printf "%s -> " "$p"; curl -s -o /dev/null -w "%{http_code}\n" "https://pak-tel.com$p"
done

# Service worker and manifest must be served from the root with the right headers
curl -sI https://pak-tel.com/sw.js | grep -iE "content-type|service-worker-allowed|cache-control"
curl -sI https://pak-tel.com/manifest.webmanifest | grep -iE "content-type|cache-control"

# The offline page must not be indexable and must not be in the sitemap
curl -s https://pak-tel.com/offline/ | grep -o 'name="robots" content="[^"]*"'
curl -s https://pak-tel.com/sitemap.xml | grep -c offline

# Headers
curl -sI https://pak-tel.com/heic-to-jpg/ | grep -Ei 'content-security|x-content|x-frame|strict-transport|cache-control'

# Sitemap and robots
curl -s https://pak-tel.com/sitemap.xml | head -20
curl -s https://pak-tel.com/robots.txt
```

Checklist:

- [ ] Every URL in the sitemap returns 200.
- [ ] `/heic-to-jpg` (no slash) redirects to `/heic-to-jpg/` with 301.
- [ ] `/esim/anything` redirects to `/`.
- [ ] A random URL renders the 404 page and returns 404.
- [ ] Security headers present on HTML responses.
- [ ] Hashed assets return a one-year immutable cache header.
- [ ] Mobile layout verified at 360 px and 768 px widths.
- [ ] One tool of each type run end-to-end in production (HEIC, image resize, PDF merge, calculator).

---

## 5. Backups and rollback

**Rollback:** Pages keeps every deployment. Project → **Deployments** → pick the previous
successful deployment → **Rollback**. This is instantaneous and requires no rebuild.

**Backups:**

| What | How | Frequency |
| --- | --- | --- |
| Source code | Git remote (GitHub) — every deployment is tied to a commit | continuous |
| Cloudflare config (`_headers`, `_redirects`) | In the repository, version-controlled | continuous |
| DNS zone | Cloudflare → DNS → Export | after any DNS change |
| Search Console / AdSense settings | Screenshot or export in those consoles | monthly |
| Content | In the repository (`src/data`, `src/pages`) | continuous |

No user data exists to back up, because no user data is stored.

---

## 6. Dependency and security maintenance

```bash
npm audit              # check advisories
npm outdated           # plan upgrades deliberately
npm test               # logic regression (tax slabs, date maths)
npm run audit:links    # structural QA over the built output
```

Upgrade one dependency at a time, then re-run the manual tool tests in `docs/QA-REPORT.md`.
`pdfjs-dist` and `pdf-lib` are the highest-risk upgrades: verify PDF rendering, merging and
split output afterwards.

---

## 5. Troubleshooting the build

### `ERR_MODULE_NOT_FOUND` for `dist-ssr/entry-server.js`

First check the two tables in §1.2 — if the log says 237 routes it is an old commit and no
code change will help; redeploy the current `main`.

Wrangler auto-configured the project because it found no Wrangler config, then rebuilt with
`@cloudflare/vite-plugin`, which changes the SSR output filename. Commit `wrangler.jsonc`
(§1.1) and redeploy; the prerender step also searches for the bundle now.

### “Running custom build `npm run build` failed” with `sh: 1: tsc: not found`

The host is installing only production dependencies. That happens when the build environment sets
`NODE_ENV=production`, which makes npm skip `devDependencies` — and `typescript` and `vite` are
devDependencies.

Fixes, in order:

1. The repository ships `.npmrc` with `include=dev`, which forces devDependencies even when
   `NODE_ENV=production` is set. Make sure the file is committed and the host is building the
   branch that contains it.
2. Remove `NODE_ENV=production` from the project’s environment variables if you added it.
3. If you run the install step yourself, use `npm ci --include=dev`.

`npm run build` starts with `scripts/preflight.mjs`, which now prints exactly this diagnosis
(Node version, missing `tsc`/`vite`) instead of failing silently.

### “Vite requires Node.js version 20.19+ or 22.12+”

The host is on an older Node. Set `NODE_VERSION=22` in the build environment variables; `.nvmrc`
at the repository root carries the same value for hosts that read it.

### Build succeeds locally but not on the host

Check, in this order: Node version, `NODE_ENV`, whether `package-lock.json` is committed and in
sync (`npm ci` fails when it is not), and the first error above the wrangler summary — the host
prints the real failure earlier in the log than the wrapper message does.
