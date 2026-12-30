import { useState } from 'react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { pkr } from './pkTax'

const GOLD_NISAB_GRAMS = 87.48
const SILVER_NISAB_GRAMS = 612.36

type Row = { key: string; label: string; hint?: string }

const ASSETS: Row[] = [
  { key: 'cash', label: 'Cash in hand and bank accounts' },
  { key: 'gold', label: 'Gold value', hint: 'Enter the current market value of all gold you own.' },
  { key: 'silver', label: 'Silver value' },
  { key: 'investments', label: 'Shares, mutual funds, prize bonds', hint: 'Market value on your zakat date.' },
  { key: 'business', label: 'Business stock and raw material', hint: 'Sale value of goods held for trade.' },
  { key: 'receivables', label: 'Money owed to you (recoverable)' },
  { key: 'property', label: 'Property held for resale' },
  { key: 'crypto', label: 'Digital assets / crypto (market value)' },
]

export function ZakatCalculatorTool() {
  const [values, setValues] = useState<Record<string, string>>({})
  const [liabilities, setLiabilities] = useState('')
  const [silverRate, setSilverRate] = useState('')
  const [goldRate, setGoldRate] = useState('')
  const [nisabBasis, setNisabBasis] = useState<'silver' | 'gold'>('silver')

  const num = (v?: string) => Math.max(0, Number(v) || 0)
  const totalAssets = ASSETS.reduce((sum, row) => sum + num(values[row.key]), 0)
  const totalLiabilities = num(liabilities)
  const netWealth = Math.max(0, totalAssets - totalLiabilities)

  const silverNisab = num(silverRate) * SILVER_NISAB_GRAMS
  const goldNisab = num(goldRate) * GOLD_NISAB_GRAMS
  const nisab = nisabBasis === 'silver' ? silverNisab : goldNisab
  const nisabKnown = nisab > 0
  const due = nisabKnown && netWealth >= nisab
  const zakat = due ? netWealth * 0.025 : 0

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <caption className="sr-only">Zakatable assets</caption>
          <tbody>
            {ASSETS.map((row) => (
              <tr key={row.key} className="border-b border-slate-100 last:border-0">
                <th scope="row" className="px-4 py-2.5 text-left font-medium">
                  <label htmlFor={`z-${row.key}`} className="text-slate-700">{row.label}</label>
                  {row.hint && <p className="mt-0.5 text-xs font-normal text-slate-400">{row.hint}</p>}
                </th>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Rs</span>
                    <input
                      id={`z-${row.key}`}
                      type="number"
                      min={0}
                      value={values[row.key] ?? ''}
                      onChange={(e) => setValues({ ...values, [row.key]: e.target.value })}
                      placeholder="0"
                      className={`${inputClass} text-right`}
                      inputMode="numeric"
                    />
                  </div>
                </td>
              </tr>
            ))}
            <tr className="border-t border-slate-200 bg-slate-50">
              <th scope="row" className="px-4 py-2.5 text-left font-medium text-slate-700">
                <label htmlFor="z-liabilities">Debts and liabilities payable now</label>
              </th>
              <td className="px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Rs</span>
                  <input id="z-liabilities" type="number" min={0} value={liabilities} onChange={(e) => setLiabilities(e.target.value)} placeholder="0" className={`${inputClass} text-right`} inputMode="numeric" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Silver price per gram (Rs)" htmlFor="z-silver" hint={`Nisab = ${SILVER_NISAB_GRAMS} g of silver`}>
          <input id="z-silver" type="number" min={0} value={silverRate} onChange={(e) => setSilverRate(e.target.value)} className={inputClass} inputMode="decimal" />
        </Field>
        <Field label="Gold price per gram (Rs)" htmlFor="z-gold" hint={`Nisab = ${GOLD_NISAB_GRAMS} g of gold (7.5 tola)`}>
          <input id="z-gold" type="number" min={0} value={goldRate} onChange={(e) => setGoldRate(e.target.value)} className={inputClass} inputMode="decimal" />
        </Field>
        <Field label="Nisab threshold basis" htmlFor="z-basis" hint="Most scholars use the lower (silver) threshold.">
          <select id="z-basis" value={nisabBasis} onChange={(e) => setNisabBasis(e.target.value as typeof nisabBasis)} className={inputClass}>
            <option value="silver">Silver — 612.36 g</option>
            <option value="gold">Gold — 87.48 g</option>
          </select>
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: 'Total assets', value: pkr(totalAssets) },
          { label: 'Net zakatable wealth', value: pkr(netWealth) },
          { label: 'Nisab threshold', value: nisabKnown ? pkr(nisab) : '—' },
          { label: 'Zakat due (2.5%)', value: due ? pkr(zakat) : pkr(0), highlight: true },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border p-4 ${s.highlight ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
            <div className={`text-xs font-medium uppercase tracking-wide ${s.highlight ? 'text-emerald-700' : 'text-slate-500'}`}>{s.label}</div>
            <div className={`mt-1 text-lg font-bold tabular-nums ${s.highlight ? 'text-emerald-900' : 'text-slate-900'}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {!nisabKnown && (
        <Alert tone="info">Enter the current silver or gold price per gram to compare your wealth against the nisab threshold.</Alert>
      )}
      {nisabKnown && !due && netWealth > 0 && (
        <Alert tone="info">Your net wealth is below the nisab threshold, so no zakat is due on these figures.</Alert>
      )}
      {due && (
        <Alert tone="success">
          Zakat is due: {pkr(zakat)} on {pkr(netWealth)} of net wealth, calculated at 2.5%.
        </Alert>
      )}

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
        <p className="font-semibold text-slate-800">Assumptions</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>Zakat is due on wealth held for one lunar year (hawl) above the nisab.</li>
          <li>Only zakatable assets are included; your home, personal car and household items are excluded.</li>
          <li>Liabilities payable immediately are deducted. Long-term financing is generally treated differently — ask a scholar.</li>
          <li>The rate is 2.5% (1/40). Nisab is 87.48 g gold or 612.36 g silver; prices change daily, so enter today's rate.</li>
        </ul>
        <p className="mt-2">
          This calculator is a planning aid, not a religious ruling. For your specific situation, consult a qualified
          scholar or your local zakat committee.
        </p>
      </div>
    </div>
  )
}
