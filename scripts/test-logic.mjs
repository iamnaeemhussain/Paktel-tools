// Logic tests for pure functions (no browser required).
// Run with: node --experimental-strip-types scripts/test-logic.mjs
import assert from 'node:assert/strict'
import { diffYMD, parseDateInput, toInputValue, totalDays, addYears } from '../src/tools/calc/dateMath.ts'
import { TAX_YEARS, computeTax } from '../src/tools/calc/pkTax.ts'
import { md5 } from '../src/lib/md5.ts'
import { parseCsv } from '../src/lib/csv.ts'
import { describeCron } from '../src/lib/cron.ts'
import { toWords, southAsian } from '../src/lib/words.ts'
import { CALC_SPECS } from '../src/tools/calc/specs.ts'
import { UNIT_CATEGORIES } from '../src/data/units.ts'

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

test('md5 matches published test vectors', () => {
  assert.equal(md5(''), 'd41d8cd98f00b204e9800998ecf8427e')
  assert.equal(md5('hello'), '5d41402abc4b2a76b9719d911017c592')
  assert.equal(md5('The quick brown fox jumps over the lazy dog'), '9e107d9d372bb6826bd81d3542a419d6')
  assert.equal(md5('a'.repeat(200)), '887f30b43b2867f4a9accceee7d16e6c')
})

test('CSV parser handles quotes, embedded commas and newlines', () => {
  const rows = parseCsv('name,note\n"Ayesha, Khan","said ""hello"""\nBilal,"line one\nline two"')
  assert.equal(rows.length, 3)
  assert.deepEqual(rows[0], ['name', 'note'])
  assert.deepEqual(rows[1], ['Ayesha, Khan', 'said "hello"'])
  assert.deepEqual(rows[2], ['Bilal', 'line one\nline two'])
})

test('CSV parser supports alternative delimiters and empty input', () => {
  assert.deepEqual(parseCsv('a;b;c\n1;2;3', ';')[1], ['1', '2', '3'])
  assert.equal(parseCsv('').length, 0)
})

test('cron descriptions read back common patterns', () => {
  assert.match(describeCron('* * * * *').text, /every minute/)
  assert.match(describeCron('*/15 9-17 * * 1-5').text, /every 15 minutes/)
  assert.match(describeCron('* * * * 1-5').text, /day of week 1 to 5/)
  assert.ok(describeCron('* * * *').error)
  assert.ok(describeCron('60 * * * *').text.includes('between 0 and 59'))
})

test('number to words covers both numbering systems', () => {
  assert.equal(toWords(0), 'zero')
  assert.equal(toWords(21), 'twenty-one')
  assert.equal(toWords(1234567), 'one million two hundred thirty-four thousand five hundred sixty-seven')
  assert.equal(southAsian(1234567), 'twelve lakh thirty-four thousand five hundred sixty-seven')
  assert.equal(southAsian(10000000), 'one crore')
})

test('loan calculator matches the standard amortisation formula', () => {
  const result = CALC_SPECS.loan.compute({ amount: 500000, rate: 12, years: 1 })
  // 500,000 at 12% APR over 12 months = 44,424.39 per month
  assert.equal(result.headline.value, '44,424.39')
  const zero = CALC_SPECS.loan.compute({ amount: 120000, rate: 0, years: 1 })
  assert.equal(zero.headline.value, '10,000.00')
})

test('compound interest, margin and markup maths are correct', () => {
  const compound = CALC_SPECS['compound-interest'].compute({ principal: 1000, rate: 10, years: 1, n: 1, monthly: 0 })
  assert.equal(compound.headline.value, '1,100.00')
  const margin = CALC_SPECS['profit-margin'].compute({ revenue: 1000, cost: 750 })
  assert.equal(margin.headline.value, '25.00%')
  const markup = CALC_SPECS.markup.compute({ cost: 1000, markup: 30 })
  assert.equal(markup.headline.value, '1,300.00')
})

test('unit converter factors round-trip', () => {
  const length = UNIT_CATEGORIES.find((c) => c.id === 'length')
  const inch = length.units.find((u) => u.id === 'in')
  const cm = length.units.find((u) => u.id === 'cm')
  assert.ok(Math.abs((2.54 * cm.factor) / inch.factor - 1) < 1e-9)
  const weight = UNIT_CATEGORIES.find((c) => c.id === 'weight')
  const tola = weight.units.find((u) => u.id === 'tola')
  assert.ok(Math.abs(tola.factor * 1000 - 11.6638125) < 1e-9)
})

console.log(results.join('\n'))
console.log(`\n${results.filter((r) => r.startsWith('✓')).length}/${results.length} logic tests passed`)
