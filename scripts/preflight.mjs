#!/usr/bin/env node
/**
 * Build preflight.
 *
 * Cloudflare Pages runs the build with NODE_ENV=production, which makes npm skip
 * devDependencies. That removes `tsc` and `vite` and produces the unhelpful error
 * "sh: 1: tsc: not found". This script turns that into an actionable message
 * instead of a mystery build failure.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const problems = []

const nodeMajor = Number(process.versions.node.split('.')[0])
const [major, minor] = process.versions.node.split('.').map(Number)
const nodeOk = major > 22 || (major === 22 && minor >= 12) || (major === 20 && minor >= 19)
if (!nodeOk) {
  problems.push(
    `Node ${process.versions.node} is too old. Vite 8 needs ^20.19 or >=22.12. ` +
      'Set NODE_VERSION=22 in the host build settings (or keep .nvmrc).',
  )
}

for (const bin of ['tsc', 'vite']) {
  if (!existsSync(join(root, 'node_modules', '.bin', bin))) {
    problems.push(
      `node_modules/.bin/${bin} is missing — dependencies were installed without devDependencies. ` +
        'The repository ships .npmrc with include=dev, so re-run `npm ci` (do not set NODE_ENV=production ' +
        'for the install step).',
    )
  }
}

// The Wrangler config is what stops `wrangler deploy` from auto-configuring the
// project for Vite (install @cloudflare/vite-plugin, rewrite vite.config.ts, rebuild
// the SSR bundle under a different filename). Losing it breaks the deploy, not the
// build, so it is checked here where the message is still readable.
const wranglerConfig = ['wrangler.jsonc', 'wrangler.json', 'wrangler.toml']
  .map((name) => join(root, name))
  .find((path) => existsSync(path))
if (!wranglerConfig) {
  problems.push(
    'wrangler.jsonc is missing. Without it `wrangler deploy` auto-configures the project ' +
      'and rebuilds the SSR bundle where scripts/prerender.mjs cannot find it. ' +
      'Restore the committed file (see docs/DEPLOYMENT.md § 1.1).',
  )
} else if (wranglerConfig.endsWith('.jsonc')) {
  const text = readFileSync(wranglerConfig, 'utf8')
  if (!/"assets"/.test(text) || !/"directory"/.test(text)) {
    problems.push('wrangler.jsonc must declare assets.directory (./dist) so the prerendered site is uploaded.')
  }
  if (/"not_found_handling"\s*:\s*"single-page-application"/.test(text)) {
    problems.push(
      'wrangler.jsonc uses single-page-application fallback. Every page is prerendered, so this would ' +
        'answer unknown URLs with 200 + the homepage (a soft 404). Use "404-page".',
    )
  }
}

if (problems.length) {
  console.error('\n✘ Build preflight failed:\n')
  for (const p of problems) console.error(`  • ${p}`)
  console.error('\nSee docs/DEPLOYMENT.md § 5 (troubleshooting).\n')
  process.exit(1)
}

console.log(`✓ Preflight: Node ${process.versions.node}, build tools present`)
