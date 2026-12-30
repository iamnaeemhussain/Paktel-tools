#!/usr/bin/env node
/**
 * Build preflight.
 *
 * Cloudflare Pages runs the build with NODE_ENV=production, which makes npm skip
 * devDependencies. That removes `tsc` and `vite` and produces the unhelpful error
 * "sh: 1: tsc: not found". This script turns that into an actionable message
 * instead of a mystery build failure.
 */
import { existsSync } from 'node:fs'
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

if (problems.length) {
  console.error('\n✘ Build preflight failed:\n')
  for (const p of problems) console.error(`  • ${p}`)
  console.error('\nSee docs/DEPLOYMENT.md § 5 (troubleshooting).\n')
  process.exit(1)
}

console.log(`✓ Preflight: Node ${process.versions.node}, build tools present`)
