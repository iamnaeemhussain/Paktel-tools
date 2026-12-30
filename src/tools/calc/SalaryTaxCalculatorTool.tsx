import { useMemo, useState } from 'react'
import { Info } from 'lucide-react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { TAX_YEARS, computeTax, pkr } from './pkTax'

export function SalaryTaxCalculatorTool() {
  const [monthly, setMonthly] = useState('150000')
  const [bonus, setBonus] = useState('0')
  const [otherIncome, setOtherIncome] = useState('0')
  const [yearId, setYearId] = useState<'TY2026' | 'TY2027'>('TY2027')

  const year = TAX_YEARS.find((y) => y.id === yearId)!
  const annual = Math.max(0, Number(monthly) || 0) * 12
  const annualBonus = Math.max(0, Number(bonus) || 0)
  const taxable = annual + annualBonus + Math.max(0, Number(otherIncome) || 0)
  const result = useMemo(() => computeTax(taxable, year), [taxable, year])
  const monthlyTax = result.total / 12
  const netMonthly = Math.max(0, Number(monthly) || 0) - monthlyTax

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Monthly gross salary (Rs)" htmlFor="sal-monthly">
          <input id="sal-monthly" type="number" min={0} value={monthly} onChange={(e) => setMonthly(e.target.value)} className={inputClass} inputMode="numeric" />
        </Field>
        <Field label="Annual bonus (Rs, optional)" htmlFor="sal-bonus">
          <input id="sal-bonus" type="number" min={0} value={bonus} onChange={(e) => setBonus(e.target.value)} className={inputClass} inputMode="numeric" />
        </Field>
        <Field label="Other annual taxable income (Rs)" htmlFor="sal-other" hint="Freelance or rental income, if any.">
          <input id="sal-other" type="number" min={0} value={otherIncome} onChange={(e) => setOtherIncome(e.target.value)} className={inputClass} inputMode="numeric" />
        </Field>
        <Field label="Tax year" htmlFor="sal-year" hint={year.period}>
          <select id="sal-year" value={yearId} onChange={(e) => setYearId(e.target.value as typeof yearId)} className={inputClass}>
            {TAX_YEARS.map((y) => (
              <option key={y.id} value={y.id}>{y.label}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200">
        <div className="grid gap-px bg-slate-200 sm:grid-cols-2">
          <div className="bg-white p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Annual taxable salary</div>
            <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{pkr(taxable)}</div>
          </div>
          <div className="bg-white p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Annual income tax</div>
            <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{pkr(result.total)}</div>
            <div className="text-xs text-slate-500">effective rate {result.effectiveRate.toFixed(2)}%</div>
          </div>
          <div className="bg-white p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Monthly tax deduction</div>
            <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">{pkr(monthlyTax)}</div>
          </div>
          <div className="bg-blue-50 p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-blue-700">Estimated monthly take-home</div>
            <div className="mt-1 text-xl font-bold tabular-nums text-blue-900">{pkr(netMonthly)}</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">How this was calculated</h2>
        <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
          <li>
            Taxable income: {pkr(annual)} salary + {pkr(annualBonus)} bonus + {pkr(Math.max(0, Number(otherIncome) || 0))} other ={' '}
            <strong>{pkr(taxable)}</strong>
          </li>
          <li>
            Slab applied: {pkr(result.slab.base)} fixed{result.slab.rate > 0 && <> + {(result.slab.rate * 100).toFixed(0)}% of the amount above {pkr(result.slab.over)}</>}
          </li>
          <li>Tax before surcharge: {pkr(result.tax)}</li>
          {result.surcharge > 0 && <li>Surcharge ({(year.surcharge!.rate * 100).toFixed(0)}% of tax, income above {pkr(year.surcharge!.threshold)}): {pkr(result.surcharge)}</li>}
          <li>Total tax: <strong>{pkr(result.total)}</strong></li>
        </ul>
      </div>

      <Alert tone="warn">
        This is an estimate using the published salaried slabs only. It ignores tax credits, medical allowance
        exemptions, provident fund treatment, surcharges on non-salary income and any employer-specific deductions.
        Confirm your liability with a tax professional or on FBR Iris before filing.
      </Alert>

      <details className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
        <summary className="cursor-pointer font-semibold text-slate-800">Show the full slab table ({year.id})</summary>
        <table className="mt-3 w-full border-collapse text-left text-xs">
          <caption className="sr-only">Salaried income tax slabs for {year.label}</caption>
          <thead>
            <tr className="bg-slate-50">
              <th scope="col" className="border border-slate-200 px-2 py-1.5">Annual taxable income</th>
              <th scope="col" className="border border-slate-200 px-2 py-1.5">Tax</th>
            </tr>
          </thead>
          <tbody>
            {year.slabs.map((s, i) => {
              const prev = i === 0 ? 0 : year.slabs[i - 1].upTo
              return (
                <tr key={i}>
                  <td className="border border-slate-200 px-2 py-1.5">
                    {i === 0 ? `Up to ${pkr(s.upTo)}` : s.upTo === Infinity ? `Above ${pkr(prev)}` : `${pkr(prev + 1)} – ${pkr(s.upTo)}`}
                  </td>
                  <td className="border border-slate-200 px-2 py-1.5">
                    {s.rate === 0 ? '0%' : `${s.base ? `${pkr(s.base)} + ` : ''}${(s.rate * 100).toFixed(0)}% of the amount above ${pkr(s.over)}`}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {year.note} Source: {year.source}. Last reviewed 30 December 2026. Always verify current rates at fbr.gov.pk.
        </p>
      </details>
    </div>
  )
}
