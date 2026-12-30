import { useState } from 'react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { pkr } from './pkTax'

type Bracket = { upTo: number; rate: number; fixed: number }

const UNPROTECTED: Bracket[] = [
  { upTo: 100, rate: 22.44, fixed: 275 },
  { upTo: 200, rate: 28.91, fixed: 300 },
  { upTo: 300, rate: 33.1, fixed: 350 },
  { upTo: 400, rate: 36.46, fixed: 400 },
  { upTo: 500, rate: 38.95, fixed: 500 },
  { upTo: 600, rate: 40.22, fixed: 675 },
  { upTo: 700, rate: 41.85, fixed: 675 },
  { upTo: Infinity, rate: 47.2, fixed: 675 },
]

const PROTECTED: Bracket[] = [
  { upTo: 100, rate: 10.54, fixed: 200 },
  { upTo: 200, rate: 13.01, fixed: 300 },
]

const LIFELINE: Bracket[] = [
  { upTo: 50, rate: 3.95, fixed: 0 },
  { upTo: 100, rate: 7.74, fixed: 0 },
]

export function ElectricityBillCalculatorTool() {
  const [units, setUnits] = useState('250')
  const [type, setType] = useState<'unprotected' | 'protected' | 'lifeline'>('unprotected')
  const [load, setLoad] = useState('2')
  const [fca, setFca] = useState('0')
  const [qta, setQta] = useState('0')
  const [gst, setGst] = useState(18)

  const u = Math.max(0, Number(units) || 0)
  const loadKw = Math.max(0, Number(load) || 0)
  const fcaRate = Math.max(0, Number(fca) || 0)
  const qtaRate = Math.max(0, Number(qta) || 0)

  const table = type === 'unprotected' ? UNPROTECTED : type === 'protected' ? PROTECTED : LIFELINE
  const bracket = table.find((b) => u <= b.upTo) ?? table[table.length - 1]

  let energy = 0
  let slabDetail = ''
  if (type === 'protected') {
    const first = Math.min(u, 100)
    const second = Math.max(0, Math.min(u, 200) - 100)
    energy = first * 10.54 + second * 13.01
    slabDetail = `${first} units × Rs 10.54${second ? ` + ${second} units × Rs 13.01` : ''}`
  } else if (type === 'lifeline') {
    energy = u * bracket.rate
    slabDetail = `${u} units × Rs ${bracket.rate}`
  } else {
    energy = u * bracket.rate
    slabDetail = `${u} units × Rs ${bracket.rate}`
  }

  const fixedCharge = type === 'lifeline' ? 0 : bracket.fixed * Math.max(loadKw, 0)
  const fuelAdj = u * fcaRate
  const quarterlyAdj = u * qtaRate
  const preTax = energy + fixedCharge + fuelAdj + quarterlyAdj
  const gstAmount = preTax * (gst / 100)
  const total = preTax + gstAmount

  const overLimit = type === 'protected' && u > 200

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Units consumed (kWh)" htmlFor="eb-units">
          <input id="eb-units" type="number" min={0} value={units} onChange={(e) => setUnits(e.target.value)} className={inputClass} inputMode="numeric" />
        </Field>
        <Field label="Consumer category" htmlFor="eb-type" hint="Protected = 200 units or less in each of the last 6 months.">
          <select id="eb-type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className={inputClass}>
            <option value="unprotected">Unprotected (regular household)</option>
            <option value="protected">Protected household</option>
            <option value="lifeline">Lifeline (≤ 100 units, 1 kW)</option>
          </select>
        </Field>
        <Field label="Sanctioned load (kW)" htmlFor="eb-load" hint="Printed on your bill; often 2–5 kW.">
          <input id="eb-load" type="number" min={0} step={0.5} value={load} onChange={(e) => setLoad(e.target.value)} className={inputClass} inputMode="decimal" />
        </Field>
        <Field label="GST rate (%)" htmlFor="eb-gst" hint="Standard rate is 18%. Confirm on your bill.">
          <input id="eb-gst" type="number" min={0} max={30} value={gst} onChange={(e) => setGst(Number(e.target.value))} className={inputClass} />
        </Field>
        <Field label="Fuel adjustment (Rs/unit)" htmlFor="eb-fca" hint="FCA varies monthly. Check your bill; 0 ignores it.">
          <input id="eb-fca" type="number" min={0} step={0.01} value={fca} onChange={(e) => setFca(e.target.value)} className={inputClass} inputMode="decimal" />
        </Field>
        <Field label="Quarterly adjustment (Rs/unit)" htmlFor="eb-qta">
          <input id="eb-qta" type="number" min={0} step={0.01} value={qta} onChange={(e) => setQta(e.target.value)} className={inputClass} inputMode="decimal" />
        </Field>
      </div>

      {overLimit && (
        <Alert tone="warn">
          A protected household is defined by staying at 200 units or less in each of the last six months. One month above
          200 units moves you to unprotected rates for several future bills, so this estimate may not match yours.
        </Alert>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <caption className="sr-only">Estimated bill breakdown</caption>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <th scope="row" className="px-4 py-2.5 text-left font-medium text-slate-700">Energy charge</th>
              <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">{pkr(energy)}</td>
            </tr>
            <tr>
              <td colSpan={2} className="px-4 pb-2 text-xs text-slate-500">{slabDetail} · slab fixed charge Rs {bracket.fixed}/kW</td>
            </tr>
            <tr>
              <th scope="row" className="px-4 py-2.5 text-left font-medium text-slate-700">Fixed charge</th>
              <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">{pkr(fixedCharge)}</td>
            </tr>
            {fcaRate > 0 && (
              <tr>
                <th scope="row" className="px-4 py-2.5 text-left font-medium text-slate-700">Fuel charges adjustment ({fcaRate}/unit)</th>
                <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">{pkr(fuelAdj)}</td>
              </tr>
            )}
            {qtaRate > 0 && (
              <tr>
                <th scope="row" className="px-4 py-2.5 text-left font-medium text-slate-700">Quarterly adjustment ({qtaRate}/unit)</th>
                <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">{pkr(quarterlyAdj)}</td>
              </tr>
            )}
            <tr>
              <th scope="row" className="px-4 py-2.5 text-left font-medium text-slate-700">GST at {gst}%</th>
              <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">{pkr(gstAmount)}</td>
            </tr>
            <tr className="bg-slate-50">
              <th scope="row" className="px-4 py-3 text-left font-bold text-slate-900">Estimated total bill</th>
              <td className="px-4 py-3 text-right text-lg font-bold tabular-nums text-slate-900">{pkr(total)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
        <p className="font-semibold text-slate-800">Rates used (S.R.O. 279(I)/2026, effective 12 February 2026)</p>
        <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
          <li>Protected: Rs 10.54 (1–100 units), Rs 13.01 (101–200), with one previous slab benefit.</li>
          <li>Unprotected: Rs 22.44 to Rs 47.20 per unit depending on the slab reached; every unit is charged at that slab rate.</li>
          <li>Lifeline: Rs 3.95 (up to 50 units), Rs 7.74 (51–100 units), no fixed charge.</li>
          <li>Fixed charges per kW of sanctioned load: Rs 200–675 by slab.</li>
        </ul>
        <p className="mt-2">
          Excludes meter rent, late payment surcharge, arrears, television fee and any DISCO-specific charges. Rates are
          reviewed periodically by NEPRA — verify against your latest bill or nepra.org.pk. Last reviewed 30 December 2026.
        </p>
      </div>
    </div>
  )
}
