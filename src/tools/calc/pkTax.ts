export type Slab = { upTo: number; base: number; rate: number; over: number }

export type TaxYear = {
  id: 'TY2026' | 'TY2027'
  label: string
  period: string
  slabs: Slab[]
  surcharge: { threshold: number; rate: number } | null
  source: string
  note: string
}

/**
 * Salaried individual slabs. Figures follow the Finance Act as published by FBR
 * (see the "Sources" section on the page). Rates are verified against public FBR
 * summaries on 30 December 2026 and must be re-checked every June budget.
 */
export const TAX_YEARS: TaxYear[] = [
  {
    id: 'TY2026',
    label: 'Tax Year 2026 (current return)',
    period: '1 July 2025 – 30 June 2026',
    slabs: [
      { upTo: 600_000, base: 0, rate: 0, over: 0 },
      { upTo: 1_200_000, base: 0, rate: 0.01, over: 600_000 },
      { upTo: 2_200_000, base: 6_000, rate: 0.11, over: 1_200_000 },
      { upTo: 3_200_000, base: 116_000, rate: 0.23, over: 2_200_000 },
      { upTo: 4_100_000, base: 346_000, rate: 0.3, over: 3_200_000 },
      { upTo: Infinity, base: 616_000, rate: 0.35, over: 4_100_000 },
    ],
    surcharge: { threshold: 10_000_000, rate: 0.09 },
    source: 'Finance Act 2025 — Income Tax Ordinance 2001, First Schedule, Part I, Division I (salaried)',
    note: 'A 9% surcharge under section 4AB applies where taxable income exceeds Rs 10,000,000.',
  },
  {
    id: 'TY2027',
    label: 'Tax Year 2027 (from 1 July 2026)',
    period: '1 July 2026 – 30 June 2027',
    slabs: [
      { upTo: 600_000, base: 0, rate: 0, over: 0 },
      { upTo: 1_200_000, base: 0, rate: 0.01, over: 600_000 },
      { upTo: 2_200_000, base: 6_000, rate: 0.11, over: 1_200_000 },
      { upTo: 3_200_000, base: 116_000, rate: 0.2, over: 2_200_000 },
      { upTo: 4_100_000, base: 316_000, rate: 0.25, over: 3_200_000 },
      { upTo: 5_600_000, base: 541_000, rate: 0.29, over: 4_100_000 },
      { upTo: 7_000_000, base: 976_000, rate: 0.32, over: 5_600_000 },
      { upTo: Infinity, base: 1_424_000, rate: 0.35, over: 7_000_000 },
    ],
    surcharge: null,
    source: 'Finance Act 2026 — salaried slabs effective 1 July 2026',
    note: 'The 9% surcharge for salaried individuals above Rs 10 million was abolished from this tax year.',
  },
]

export function computeTax(taxable: number, year: TaxYear) {
  const slab = year.slabs.find((s) => taxable <= s.upTo) ?? year.slabs[year.slabs.length - 1]
  const tax = Math.max(0, slab.base + slab.rate * Math.max(0, taxable - slab.over))
  const surcharge =
    year.surcharge && taxable > year.surcharge.threshold ? tax * year.surcharge.rate : 0
  return {
    slab,
    tax,
    surcharge,
    total: tax + surcharge,
    effectiveRate: taxable > 0 ? ((tax + surcharge) / taxable) * 100 : 0,
  }
}

export const pkr = (n: number) =>
  `Rs ${Math.round(n).toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
