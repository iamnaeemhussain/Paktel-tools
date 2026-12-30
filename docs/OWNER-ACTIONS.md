# Owner actions

Things only the account/domain owner can do. Everything else in the project is complete.

## Before launch (required)

1. **Confirm the contact email.** The site publishes `hello@pak-tel.com`
   (`SITE.email` in `src/data/site.ts`, used in the footer, About, Contact, Privacy and
   Disclaimer pages). Create the mailbox or change the address — a non-working contact is an
   AdSense and trust problem.
2. **Deploy to Cloudflare Pages** following `docs/DEPLOYMENT.md` (build `npm run build`,
   output `dist`), point `pak-tel.com` at it, and enable “Always Use HTTPS”.
3. **Run the manual tests** in `docs/QA-REPORT.md` §2 and the network inspection in §3 in a
   real browser. This is the only outstanding verification step. Pay particular attention to
   the microphone (voice recorder), MediaRecorder (video trim/compress) and Web Audio
   (audio conversion) paths, and to `Permissions-Policy: microphone=(self)` in
   `public/_headers` — a stricter policy would silently break the recorder.
4. **Decide about `www`.** Canonical URLs use the apex (`https://pak-tel.com`). Redirect the
   other hostname to it so there is exactly one indexable host.

## Build environment (do this once)

* Set **Node 22** for the Pages project (`NODE_VERSION=22`; `.nvmrc` carries the same value).
* Do **not** set `NODE_ENV=production` as a build variable. It makes npm skip `devDependencies`,
  which removes `tsc` and `vite` and fails the build. The repository's `.npmrc` (`include=dev`)
  defends against this, but leaving the variable unset is cleaner.
* If a build fails, read the first error, not the wrangler summary at the end — `docs/DEPLOYMENT.md`
  § 5 lists the two failures seen in practice (`tsc: not found`, Node too old).

## Optional, after launch

* **Browser share data.** Add real traffic data before deciding which of the 208 tools deserve
  content depth or internal-link priority. No keyword volumes are claimed anywhere in the repo.
* **Local AI tools.** Intentionally absent: on-device transcription or segmentation needs a
  40–200 MB model download from a third-party CDN, which would break the “no external requests”
  privacy claim. If you accept that trade-off later, bundle the model as a static asset and
  update the privacy policy first.

## When you are ready to monetise (AdSense)

5. **Apply for AdSense** with the live domain. Approval is Google’s decision and is not
   guaranteed by anything in this repository.
6. **Publish the real publisher ID.** After approval:
   * put `pub-…` into `SITE.adsensePublisherId` in `src/data/site.ts`;
   * add the AdSense script tag to `index.html`;
   * replace the comment in `public/ads.txt` with the exact line AdSense shows, for example
     `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`.
   * Never copy an ID from a tutorial — a wrong ads.txt suppresses serving.
7. **Check the CMP requirement.** For EEA/UK traffic, Google requires a Google-certified CMP
   for personalised ads. The built-in banner records consent, but if your traffic includes
   EEA/UK users, swap it for a certified CMP (e.g. Google’s own Privacy & messaging) before
   enabling personalised ads there.
8. **Review placements** after approval. Suggested: one unit below the tool interface, one in
   the sidebar, none above the fold on mobile, never adjacent to a download button.

## Analytics and search

9. **Google Analytics 4** — add the measurement ID to `SITE.gaMeasurementId`, load gtag only
   after consent, and keep the recommended events (`tool_opened`, `processing_completed`,
   `download_completed`) free of filenames and file contents.
10. **Search Console** — verify by DNS TXT, submit `https://pak-tel.com/sitemap.xml`, then
    inspect and request indexing for the homepage, one category page, one tool page and one
    guide. Re-check the Pages report weekly for the first month.
11. **Bing Webmaster Tools** (optional, free) — import from Search Console.

## On a schedule

12. **After every June budget / NEPRA notification**: update
    `src/tools/calc/pkTax.ts` and `src/tools/calc/ElectricityBillCalculatorTool.tsx`,
    change the “Last reviewed” dates (in the tool components, the tool content files and
    the legal pages), re-run `npm test`, and redeploy.
13. **Monthly**: review AdSense policy centre, Search Console manual actions, and the tool
    pages with the worst engagement.
14. **Quarterly**: `npm audit`, dependency updates, then repeat the manual test pass.

## Explicitly not done (and why)

* No AdSense publisher ID, GA4 ID, ads.txt seller record, company registration number,
  postal address or staff details are invented anywhere in this project.
* No keyword volume figures are published, because Keyword Planner data is account-bound and
  could not be verified here. `docs/SEO.md` marks volumes as unavailable and lists the method
  to obtain them.
* The site was not deployed, because no Cloudflare account access exists in this environment.

## Installable app

15. **Install and test on real devices** — Android Chrome, Samsung Internet, iOS Safari,
    Windows Chrome/Edge, macOS Chrome/Safari, desktop Firefox. The expected behaviour for
    each is in `docs/QA-REPORT.md` §8.2. Record anything that does not match.
16. **Lighthouse on the deployed URL** — run on `/`, `/image-compressor/`, `/pdf-tools/` and
    one guide. Confirm “Installable”, no service-worker errors, and record LCP / INP / CLS.
    INP only becomes meaningful with real traffic; use the field report in Search Console
    once it has data.
17. **DevTools Application panel** — Manifest (no icon warnings), Service Workers
    (activated), Cache Storage (`pak-tel-*` caches populated), Storage usage matching `/app/`.
18. **After a deploy**, open the site in a tab you left open and confirm the
    “A new version of Pak-Tel Tools is available” notice appears instead of the page
    changing underneath you.
