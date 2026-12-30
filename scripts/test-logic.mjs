// Logic tests for pure functions (no browser required).
// Run with: node --experimental-strip-types scripts/test-logic.mjs
import assert from 'node:assert/strict'
import { diffYMD, parseDateInput, toInputValue, totalDays, addYears } from '../src/tools/calc/dateMath.ts'
import { TAX_YEARS, computeTax } from '../src/tools/calc/pkTax.ts'

const results = []
function test(name, fn) {
  try {
    fn()
    results.push(`✓ ${name}`)
  } catch (err) {
    results.push(`✗ ${name} — ${err.message}`)
    process.exitCode = 1
  }
}

test('parseDateInput rejects impossible dates', () => {
  assert.equal(parseDateInput('2025-02-30'), null)
  assert.equal(parseDateInput('2025-13-01'), null)
  assert.ok(parseDateInput('2024-02-29'))
})

test('totalDays counts real calendar days', () => {
  assert.equal(totalDays(parseDateInput('2024-01-01'), parseDateInput('2024-03-01')), 60)
  assert.equal(totalDays(parseDateInput('2023-01-01'), parseDateInput('2024-01-01')), 365)
})

test('diffYMD produces expected calendar result', () => {
  const d = diffYMD(parseDateInput('2000-01-15'), parseDateInput('2026-03-14'))
  assert.deepEqual(d, { years: 26, months: 1, days: 27 })
})

test('diffYMD handles 29 February birthdays', () => {
  const d = diffYMD(parseDateInput('2004-02-29'), parseDateInput('2026-02-28'))
  assert.deepEqual(d, { years: 21, months: 11, days: 30 })
})

test('diffYMD round-trips back to the reference date', () => {
  const from = parseDateInput('1995-07-31')
  const to = parseDateInput('2026-12-30')
  const d = diffYMD(from, to)
  let cursor = new Date(from)
  cursor = addYears(cursor, d.years)
  cursor = new Date(cursor.getFullYear(), cursor.getMonth() + d.months, cursor.getDate())
  cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + d.days)
  assert.equal(toInputValue(cursor), '2026-12-30')
})

test('salaried tax matches published TY2026 examples', () => {
  const ty = TAX_YEARS.find((y) => y.id === 'TY2026')
  assert.equal(computeTax(600_000, ty).total, 0)
  assert.equal(Math.round(computeTax(900_000, ty).total), 3_000)
  assert.equal(Math.round(computeTax(1_200_000, ty).total), 6_000)
  assert.equal(Math.round(computeTax(2_400_000, ty).total), 162_000)
  assert.equal(Math.round(computeTax(3_000_000, ty).total), 300_000)
})

test('TY2026 surcharge applies above Rs 10 million', () => {
  const ty = TAX_YEARS.find((y) => y.id === 'TY2026')
  const r = computeTax(12_000_000, ty)
  assert.equal(Math.round(r.tax), 3_381_000)
  assert.equal(Math.round(r.surcharge), 304_290)
  assert.equal(Math.round(r.total), 3_685_290)
})

test('TY2027 slabs apply reduced rates and no surcharge', () => {
  const ty = TAX_YEARS.find((y) => y.id === 'TY2027')
  assert.equal(Math.round(computeTax(3_000_000, ty).total), 276_000) // 116,000 + 20% of 800,000
  assert.equal(Math.round(computeTax(12_000_000, ty).total), 3_174_000) // 1,424,000 + 35% of 5,000,000
  assert.equal(computeTax(12_000_000, ty).surcharge, 0)
})

test('tax is monotonic and never negative', () => {
  for (const ty of TAX_YEARS) {
    let prev = -1
    for (let income = 0; income <= 15_000_000; income += 250_000) {
      const t = computeTax(income, ty).total
      assert.ok(t >= 0)
      assert.ok(t >= prev, `tax decreased at ${income}`)
      prev = t
    }
  }
})

console.log(results.join('\n'))
console.log(`\n${results.filter((r) => r.startsWith('✓')).length}/${results.length} logic tests passed`)
