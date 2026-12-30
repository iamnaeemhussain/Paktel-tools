#!/usr/bin/env node
/**
 * Static QA checks over the prerendered dist/ output.
 * Verifies: internal links resolve, canonical URLs are correct, titles and
 * descriptions are unique, every page has one H1, and nothing is orphaned.
 */
import { readFile, readdir, stat } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dist = join(root, 'dist')
const SITE = 'https://pak-tel.com'

/**
 * Pages that must stay out of the index: the 404 and the offline fallback.
 * They still need a canonical and a title, but they must carry `noindex`, must
 * not be required to have inbound links, and must not appear in the sitemap.
 */
const NOINDEX = new Set(['/404/', '/404.html', '/offline/'])

async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full)))
    else if (entry.name.endsWith('.html')) out.push(full)
  }
  return out
}

const files = await walk(dist)
const pages = []
let errors = 0
const fail = (msg) => {
  console.log(`  ✗ ${msg}`)
  errors++
}

const titles = new Map()
const descriptions = new Map()
const inbound = new Map()

for (const file of files) {
  const html = await readFile(file, 'utf8')
  const rel = '/' + file.slice(dist.length + 1).replace(/index\.html$/, '').replace(/\\/g, '/')
  pages.push(rel)

  const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? ''
  const desc = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? ''
  const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1] ?? ''
  const h1s = (html.match(/<h1[\s>]/g) ?? []).length

  if (!title) fail(`${rel} has no <title>`)
  if (!desc) fail(`${rel} has no meta description`)
  if (!canonical) fail(`${rel} has no canonical`)
  if (canonical && canonical !== `${SITE}${rel === '/404.html' ? '/404/' : rel}`) fail(`${rel} canonical mismatch: ${canonical}`)
  if (h1s !== 1) fail(`${rel} has ${h1s} <h1> elements (expected 1)`)
  if (desc.length > 175) fail(`${rel} description is ${desc.length} chars (over 175)`)
  const robots = /<meta name="robots" content="([^"]*)"/.exec(html)?.[1] ?? ''
  if (NOINDEX.has(rel) && !robots.includes('noindex')) fail(`${rel} must be noindex (found "${robots}")`)
  if (!NOINDEX.has(rel) && robots.includes('noindex')) fail(`${rel} is unexpectedly noindex`)
  if (title.length > 75) console.log(`  ! ${rel} title length ${title.length}`)

  if (titles.has(title)) fail(`duplicate title "${title}" on ${rel} and ${titles.get(title)}`)
  else titles.set(title, rel)
  if (descriptions.has(desc)) fail(`duplicate description on ${rel} and ${descriptions.get(desc)}`)
  else descriptions.set(desc, rel)

  // Collect internal links
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = m[1]
    if (href.startsWith('/assets/') || href === '/favicon.svg' || href === '/sitemap.xml' || href === '/robots.txt') continue
    inbound.set(href, (inbound.get(href) ?? 0) + 1)
  }
  if (!html.includes('<div id="root">') || html.length < 800) fail(`${rel} looks empty`)
}

// Every internal link target must exist as a prerendered page
for (const [href, count] of inbound) {
  const target = href.endsWith('/') ? join(dist, href, 'index.html') : join(dist, href)
  try {
    const s = await stat(target)
    if (!s.isFile()) throw new Error('not a file')
  } catch {
    fail(`broken internal link: ${href} (${count} references)`)
  }
}

// Orphan check: every page except home must be linked from at least one page
for (const page of pages) {
  if (page === '/' || NOINDEX.has(page)) continue
  if (!inbound.has(page)) fail(`orphan page (no internal links point to it): ${page}`)
}

// Sitemap must list every page
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8')
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
for (const page of pages) {
  if (NOINDEX.has(page)) continue
  if (!locs.includes(`${SITE}${page}`)) fail(`sitemap missing ${page}`)
}
for (const page of NOINDEX) {
  if (locs.includes(`${SITE}${page}`)) fail(`sitemap must not list noindex page ${page}`)
}
for (const loc of locs) {
  const path = loc.replace(SITE, '')
  if (!pages.includes(path)) fail(`sitemap lists a non-existent page: ${loc}`)
}

console.log(`\nChecked ${pages.length} prerendered pages, ${inbound.size} internal link targets`)
console.log(errors === 0 ? '✓ No problems found' : `✗ ${errors} problem(s) found`)
process.exitCode = errors === 0 ? 0 : 1
