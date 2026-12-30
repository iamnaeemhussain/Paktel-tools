#!/usr/bin/env node
/**
 * Generates dist/sw.js after the prerender step.
 *
 * Precache = application shell (HTML, CSS, core JS, Latin font files, icons) plus every
 * build chunk small enough to be worth carrying offline. The heavy on-demand libraries
 * (HEIC decoder, PDF.js, pdf-lib, LAME) are deliberately excluded: they are cached the
 * first time a tool that uses them is opened.
 *
 * The cache name carries a content hash, so a new build creates a new cache and the old
 * one is deleted on activation.
 */
import { readFile, writeFile, readdir, stat } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dist = join(root, 'dist')
const assetsDir = join(dist, 'assets')

const HEAVY = ['heic2any', 'pdfjs', 'pdflib', 'lamejs']
const MAX_CHUNK = 160 * 1024

const entries = await readdir(assetsDir)
const precache = []

for (const file of entries) {
  const full = join(assetsDir, file)
  const { size } = await stat(full)
  if (file.endsWith('.css')) {
    precache.push(`/assets/${file}`)
  } else if (file.endsWith('.js')) {
    if (HEAVY.some((prefix) => file.startsWith(prefix))) continue
    if (size > MAX_CHUNK) continue
    precache.push(`/assets/${file}`)
  } else if (file.endsWith('.woff2')) {
    // Latin subsets cover the site copy; other subsets stay on demand.
    if (/-latin(-ext)?-wght-normal/.test(file)) precache.push(`/assets/${file}`)
  }
}

precache.push(
  '/',
  '/offline/',
  '/app/',
  '/manifest.webmanifest',
  '/favicon-32.png',
  '/apple-touch-icon.png',
  '/logo-mark.webp',
  '/logo.webp',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-192.png',
  '/icons/maskable-512.png',
)

const unique = [...new Set(precache)].sort()
const template = await readFile(join(root, 'scripts/sw-template.js'), 'utf8')
const indexHtml = await readFile(join(dist, 'index.html'), 'utf8')
const version = createHash('sha256')
  .update(indexHtml)
  .update(unique.join('|'))
  .digest('hex')
  .slice(0, 12)

const output = template
  .replace('__VERSION__', version)
  .replace('__PRECACHE__', JSON.stringify(unique, null, 2))

await writeFile(join(dist, 'sw.js'), output, 'utf8')

const bytes = unique.reduce((sum, url) => sum + url.length, 0)
console.log(`✓ Service worker ${version} — ${unique.length} precached URLs`)
