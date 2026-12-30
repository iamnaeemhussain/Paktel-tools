import { useState } from 'react'
import { Field, inputClass } from '../../components/tools/ToolUI'

const fmt = (n: number) =>
  Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—'

export function PercentageCalculatorTool() {
  const [pct, setPct] = useState('15')
  const [ofValue, setOfValue] = useState('200')
  const [part, setPart] = useState('30')
  const [whole, setWhole] = useState('150')
  const [from, setFrom] = useState('100')
  const [to, setTo] = useState('125')

  const p1 = (Number(pct) / 100) * Number(ofValue)
  const p2 = Number(whole) ? (Number(part) / Number(whole)) * 100 : NaN
  const change = Number(from) ? ((Number(to) - Number(from)) / Math.abs(Number(from))) * 100 : NaN
  const isIncrease = Number(to) >= Number(from)

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">1. What is X% of Y?</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Percentage (X)" htmlFor="pct-x">
            <input id="pct-x" type="number" value={pct} onChange={(e) => setPct(e.target.value)} className={inputClass} inputMode="decimal" />
          </Field>
          <Field label="Of value (Y)" htmlFor="pct-y">
            <input id="pct-y" type="number" value={ofValue} onChange={(e) => setOfValue(e.target.value)} className={inputClass} inputMode="decimal" />
          </Field>
          <div className="rounded-xl bg-blue-50 px-4 py-2.5 text-center sm:min-w-32">
            <div className="text-xs font-medium uppercase tracking-wide text-blue-700">Result</div>
            <div className="text-xl font-bold tabular-nums text-blue-900">{fmt(p1)}</div>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {pct}% of {ofValue} = ({pct} ÷ 100) × {ofValue} = {fmt(p1)}
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">2. X is what percent of Y?</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Part (X)" htmlFor="pct-part">
            <input id="pct-part" type="number" value={part} onChange={(e) => setPart(e.target.value)} className={inputClass} inputMode="decimal" />
          </Field>
          <Field label="Whole (Y)" htmlFor="pct-whole">
            <input id="pct-whole" type="number" value={whole} onChange={(e) => setWhole(e.target.value)} className={inputClass} inputMode="decimal" />
          </Field>
          <div className="rounded-xl bg-blue-50 px-4 py-2.5 text-center sm:min-w-32">
            <div className="text-xs font-medium uppercase tracking-wide text-blue-700">Result</div>
            <div className="text-xl font-bold tabular-nums text-blue-900">{fmt(p2)}%</div>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {part} ÷ {whole} × 100 = {fmt(p2)}%
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">3. Percentage increase or decrease</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="From" htmlFor="pct-from">
            <input id="pct-from" type="number" value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} inputMode="decimal" />
          </Field>
          <Field label="To" htmlFor="pct-to">
            <input id="pct-to" type="number" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} inputMode="decimal" />
          </Field>
          <div className={`rounded-xl px-4 py-2.5 text-center sm:min-w-32 ${isIncrease ? 'bg-emerald-50' : 'bg-rose-50'}`}>
            <div className={`text-xs font-medium uppercase tracking-wide ${isIncrease ? 'text-emerald-700' : 'text-rose-700'}`}>
              {isIncrease ? 'Increase' : 'Decrease'}
            </div>
            <div className={`text-xl font-bold tabular-nums ${isIncrease ? 'text-emerald-900' : 'text-rose-900'}`}>
              {fmt(Math.abs(change))}%
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          ({to} − {from}) ÷ |{from}| × 100 = {fmt(change)}%
        </p>
      </section>
    </div>
  )
}
