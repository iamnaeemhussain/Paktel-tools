#!/usr/bin/env node
/**
 * Static prerender for pak-tel.com.
 *
 * 1. Imports the SSR bundle built by `vite build --ssr src/entry-server.tsx`.
 * 2. Renders every route in ROUTE_META to HTML.
 * 3. Injects per-route <title>, description, canonical and Open Graph tags.
 * 4. Writes dist/<route>/index.html so Cloudflare Pages serves real HTML
 *    (crawlers and slow connections get the full page without JavaScript).
 * 5. Generates dist/sitemap.xml and dist/404.html.
 */
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dist = join(root, 'dist')
const SITE_URL = 'https://pak-tel.com'

const { render, ROUTE_META, ALL_PATHS, SITE } = await import(join(root, 'dist-ssr/entry-server.js'))

const template = await readFile(join(dist, 'index.html'), 'utf8')

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Site-wide entity, emitted into the static HTML so crawlers see the brand logo
 * without running JavaScript.
 */
const organisationLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/logo.png`,
  image: `${SITE.url}/og-image.png`,
  email: SITE.email,
  description:
    'Free, privacy-first browser tools for images, PDFs, audio, video, QR codes and everyday calculations. Files are processed on the visitor’s device and never uploaded.',
})

function headFor(path, meta) {
  const url = `${SITE_URL}${path}`
  const robots = path === '/404/' ? 'noindex, follow' : 'index, follow'
  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Pak-Tel Digital Tools" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE_URL}/og-image.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Pak-Tel Digital Tools — free, private browser tools" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:image" content="${SITE_URL}/og-image.png" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    path === '/' ? `<script type="application/ld+json">${organisationLd}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ')
}

// Strip the tags we regenerate per route (keeps index.html readable in dev).
function stripHead(html) {
  return html
    .replace(/\s*<title>[\s\S]*?<\/title>/g, '')
    .replace(/\s*<meta name="description"[^>]*>/g, '')
    .replace(/\s*<meta name="robots"[^>]*>/g, '')
    .replace(/\s*<meta property="og:[^"]*"[^>]*>/g, '')
    .replace(/\s*<meta name="twitter:[^"]*"[^>]*>/g, '')
    .replace(/\s*<link rel="canonical"[^>]*>/g, '')
}

const clean = stripHead(template)
let count = 0

for (const path of ALL_PATHS) {
  const meta = ROUTE_META[path]
  const html = render(path)
  const withHead = clean.replace('</head>', `  ${headFor(path, meta)}\n  </head>`).replace('<div id="root"></div>', `<div id="root">${html}</div>`)

  const outPath = path === '/' ? join(dist, 'index.html') : join(dist, path.replace(/^\/|\/$/g, ''), 'index.html')
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, withHead, 'utf8')
  count++
}

// 404 page (Cloudflare Pages serves /404.html for unknown paths)
const notFound = clean
  .replace('</head>', `  ${headFor('/404/', ROUTE_META['/404/'])}\n  </head>`)
  .replace('<div id="root"></div>', `<div id="root">${render('/404/')}</div>`)
await writeFile(join(dist, '404.html'), notFound, 'utf8')

// sitemap.xml
const today = new Date().toISOString().slice(0, 10)
const priority = (p) => (p === '/' ? '1.0' : p.split('/').filter(Boolean).length === 1 ? '0.8' : '0.7')
const urls = ALL_PATHS.map(
  (p) => `  <url>\n    <loc>${SITE_URL}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${priority(p)}</priority>\n  </url>`,
).join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
await writeFile(join(dist, 'sitemap.xml'), sitemap, 'utf8')

// Remove the SSR build artefacts from the deployable output
await rm(join(root, 'dist-ssr'), { recursive: true, force: true })

console.log(`✓ Prerendered ${count} routes + 404 page, sitemap with ${ALL_PATHS.length} URLs`)
