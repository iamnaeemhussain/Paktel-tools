import { useMemo, useState } from 'react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { UNIT_CATEGORIES } from '../../data/units'
import { CALC_SPECS } from './specs'
import { southAsian, toWords } from '../../lib/words'

const fmt = (n: number, digits = 4) => {
  if (!Number.isFinite(n)) return '—'
  const abs = Math.abs(n)
  if (abs !== 0 && (abs < 0.0001 || abs >= 1e12)) return n.toExponential(4)
  return n.toLocaleString('en-US', { maximumFractionDigits: digits })
}

export function FormulaCalculator({ id }: { id: keyof typeof CALC_SPECS }) {
  const spec = CALC_SPECS[id]
  const [values, setValues] = useState<Record<string, number>>(() => Object.fromEntries(spec.fields.map((f) => [f.key, f.value])))

  const result = useMemo(() => {
    try {
      return spec.compute(values)
    } catch {
      return null
    }
  }, [spec, values])

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {spec.fields.map((f) => (
          <Field key={f.key} label={f.label + (f.suffix ? ` (${f.suffix})` : '')} htmlFor={`calc-${f.key}`}>
            <input
              id={`calc-${f.key}`}
              type="number"
              value={Number.isFinite(values[f.key]) ? values[f.key] : ''}
              min={f.min}
              max={f.max}
              step={f.step ?? 1}
              onChange={(e) => setValues({ ...values, [f.key]: e.target.value === '' ? 0 : Number(e.target.value) })}
              className={inputClass}
            />
          </Field>
        ))}
      </div>

      {result && (
        <div className="overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <div className="border-b border-blue-100 p-5">
            <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">{result.headline.label}</p>
            <p className="text-3xl font-extrabold tracking-tight text-blue-950">{result.headline.value}</p>
          </div>
          <dl className="divide-y divide-blue-100/70">
            {result.rows.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-4 px-5 py-2.5">
                <dt className="text-sm text-slate-600">{row.label}</dt>
                <dd className="text-sm font-semibold text-slate-900 tabular-nums">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {result?.note && <Alert tone="info">{result.note}</Alert>}
      <p className="text-xs text-slate-500">Amounts are shown without a currency symbol so the calculator works for rupees, dollars or any other currency — the maths is the same.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ units */
export function UnitConverterTool({ category }: { category: string }) {
  const cat = UNIT_CATEGORIES.find((c) => c.id === category) ?? UNIT_CATEGORIES[0]
  const [from, setFrom] = useState(cat.units[0].id)
  const [to, setTo] = useState(cat.units[Math.min(2, cat.units.length - 1)].id)
  const [amount, setAmount] = useState('1')

  const numeric = Number(amount.replace(/,/g, ''))
  const fromUnit = cat.units.find((u) => u.id === from) ?? cat.units[0]
  const toUnit = cat.units.find((u) => u.id === to) ?? cat.units[1]
  const converted = (numeric * fromUnit.factor) / toUnit.factor

  return (
    <div className="space-y-4">
      <div className="grid items-end gap-4 sm:grid-cols-[1fr,auto,1fr]">
        <div className="space-y-2">
          <Field label="Value" htmlFor="unit-amount">
            <input id="unit-amount" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className={inputClass} />
          </Field>
          <Field label="From" htmlFor="unit-from">
            <select id="unit-from" value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass}>
              {cat.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </Field>
        </div>
        <Button
          variant="secondary"
          className="mx-auto"
          onClick={() => {
            setFrom(to)
            setTo(from)
            setAmount(String(Number(converted.toFixed(6))))
          }}
          aria-label="Swap units"
        >
          ⇄
        </Button>
        <div className="space-y-2">
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
            <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">Result</p>
            <p className="text-xl font-bold break-words text-blue-950 tabular-nums">{fmt(converted, 6)}</p>
          </div>
          <Field label="To" htmlFor="unit-to">
            <select id="unit-to" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass}>
              {cat.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </Field>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <caption className="bg-slate-50 px-4 py-2 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {amount || 1} {fromUnit.label} converted to every {cat.label.toLowerCase()} unit
          </caption>
          <tbody className="divide-y divide-slate-100">
            {cat.units.map((u) => (
              <tr key={u.id} className={u.id === to ? 'bg-blue-50/60' : undefined}>
                <th scope="row" className="px-4 py-2 text-left font-normal text-slate-600">{u.label}</th>
                <td className="px-4 py-2 text-right font-medium text-slate-900 tabular-nums">{fmt((numeric * fromUnit.factor) / u.factor, 6)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cat.note && <Alert tone="info">{cat.note}</Alert>}
      <p className="text-xs text-slate-500">Conversions use exact international definitions where they exist and are rounded for display only.</p>
    </div>
  )
}

export function TemperatureTool() {
  const [c, setC] = useState('0')
  const celsius = Number(c)
  const valid = Number.isFinite(celsius)
  return (
    <div className="space-y-4">
      <Field label="Celsius (°C)" htmlFor="temp-c">
        <input id="temp-c" value={c} onChange={(e) => setC(e.target.value)} inputMode="decimal" className={inputClass} />
      </Field>
      {valid ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Fahrenheit', value: `${((celsius * 9) / 5 + 32).toFixed(2)} °F` },
            { label: 'Kelvin', value: `${(celsius + 273.15).toFixed(2)} K` },
            { label: 'Rankine', value: `${((celsius + 273.15) * 1.8).toFixed(2)} °R` },
          ].map((row) => (
            <div key={row.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{row.label}</p>
              <p className="text-lg font-bold text-slate-900 tabular-nums">{row.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <Alert tone="error">Enter a number to convert.</Alert>
      )}
      <p className="text-xs text-slate-500">Below −273.15 °C is below absolute zero and physically impossible; the formula still computes it.</p>
    </div>
  )
}

export function NumberWordsTool() {
  const [value, setValue] = useState('1234567')
  const n = Math.floor(Number(value.replace(/,/g, '')))
  const valid = Number.isFinite(n) && Math.abs(n) < 1e15
  return (
    <div className="space-y-4">
      <Field label="Number" htmlFor="nw-in" hint="Whole numbers up to about a quadrillion.">
        <input id="nw-in" value={value} onChange={(e) => setValue(e.target.value)} inputMode="numeric" className={inputClass} />
      </Field>
      {valid ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">International (short scale)</p>
            <p className="text-lg font-semibold text-slate-900 capitalize">{toWords(n)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">South Asian system (lakh / crore)</p>
            <p className="text-lg font-semibold text-slate-900 capitalize">{southAsian(Math.abs(n))}{n < 0 ? ' (negative)' : ''}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Currency reading</p>
            <p className="text-lg font-semibold text-slate-900 capitalize">
              {southAsian(Math.abs(Math.trunc(n)))} rupees{n % 1 ? ' and paisa' : ''}
            </p>
            <p className="mt-1 text-xs text-slate-500">For cheques and invoices, write the amount in words exactly as your bank requires and confirm the format with them.</p>
          </div>
        </div>
      ) : (
        <Alert tone="error">Enter a number between −999,999,999,999,999 and 999,999,999,999,999.</Alert>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ roman numerals */
const ROMAN: [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
]

export function RomanTool() {
  const [value, setValue] = useState('2026')
  const trimmed = value.trim().toUpperCase()
  const output = useMemo(() => {
    if (!trimmed) return ''
    if (/^\d+$/.test(trimmed)) {
      let n = Number(trimmed)
      if (n < 1 || n > 3999) return 'Roman numerals in this tool cover 1 to 3999.'
      let out = ''
      for (const [num, sym] of ROMAN) {
        while (n >= num) {
          out += sym
          n -= num
        }
      }
      return out
    }
    if (/^[IVXLCDM]+$/.test(trimmed)) {
      const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }
      let total = 0
      for (let i = 0; i < trimmed.length; i++) {
        const cur = map[trimmed[i]]
        const next = map[trimmed[i + 1]] ?? 0
        total += cur < next ? -cur : cur
      }
      return String(total)
    }
    return 'Enter a number (1–3999) or a Roman numeral.'
  }, [trimmed])

  return (
    <div className="space-y-4">
      <Field label="Number or Roman numeral" htmlFor="roman-in" hint="Works in both directions: 2026 → MMXXVI, or MMXXVI → 2026.">
        <input id="roman-in" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
      </Field>
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">Result</p>
        <p className="text-2xl font-bold break-words text-blue-950">{output}</p>
      </div>
      <p className="text-xs text-slate-500">Standard subtractive notation is used (IV, IX, XL, XC, CD, CM). Roman numerals have no zero and no negative values.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ random numbers */
export function RandomTool() {
  const [min, setMin] = useState(1)
  const [max, setMax] = useState(100)
  const [count, setCount] = useState(1)
  const [unique, setUnique] = useState(false)
  const [decimals, setDecimals] = useState(0)
  const [results, setResults] = useState<number[]>([])

  const generate = () => {
    const lo = Math.min(min, max)
    const hi = Math.max(min, max)
    const total = Math.max(1, Math.min(1000, Math.round(count)))
    const span = hi - lo + 1
    if (unique && decimals === 0 && total > span) {
      setResults([])
      return
    }
    const out: number[] = []
    const seen = new Set<number>()
    let guard = 0
    while (out.length < total && guard < total * 200) {
      guard++
      const raw = lo + (crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) * (hi - lo)
      const value = Number(raw.toFixed(decimals))
      if (unique && decimals === 0) {
        if (seen.has(value)) continue
        seen.add(value)
      }
      out.push(value)
    }
    setResults(out)
  }

  const tooMany = unique && decimals === 0 && Math.max(1, Math.round(count)) > Math.abs(Math.max(min, max) - Math.min(min, max)) + 1

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Minimum" htmlFor="rnd-min"><input id="rnd-min" type="number" value={min} onChange={(e) => setMin(Number(e.target.value))} className={inputClass} /></Field>
        <Field label="Maximum" htmlFor="rnd-max"><input id="rnd-max" type="number" value={max} onChange={(e) => setMax(Number(e.target.value))} className={inputClass} /></Field>
        <Field label="How many" htmlFor="rnd-count"><input id="rnd-count" type="number" min={1} max={1000} value={count} onChange={(e) => setCount(Number(e.target.value))} className={inputClass} /></Field>
        <Field label="Decimal places" htmlFor="rnd-dec"><input id="rnd-dec" type="number" min={0} max={8} value={decimals} onChange={(e) => setDecimals(Math.max(0, Math.min(8, Number(e.target.value))))} className={inputClass} /></Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} className="h-4 w-4" /> No repeats (whole numbers only)
      </label>
      <Button onClick={generate}>Generate random numbers</Button>
      {tooMany && <Alert tone="error">You cannot draw more unique whole numbers than the range contains.</Alert>}
      {results.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap gap-2">
            {results.map((r, i) => (
              <span key={i} className="rounded-lg bg-white px-3 py-1.5 font-mono text-sm font-semibold text-slate-900 shadow-sm">{r}</span>
            ))}
          </div>
        </div>
      )}
      <p className="text-xs text-slate-500">Numbers come from <code>crypto.getRandomValues</code> — cryptographically strong randomness, not <code>Math.random</code>.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ date maths */
export function DateMathTool({ mode }: { mode: 'add' | 'subtract' }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [years, setYears] = useState(0)
  const [months, setMonths] = useState(0)
  const [days, setDays] = useState(30)

  const result = useMemo(() => {
    const start = new Date(`${date}T00:00:00`)
    if (Number.isNaN(start.getTime())) return null
    const d = new Date(start)
    const sign = mode === 'add' ? 1 : -1
    d.setFullYear(d.getFullYear() + sign * years)
    d.setMonth(d.getMonth() + sign * months)
    d.setDate(d.getDate() + sign * days)
    return d
  }, [date, years, months, days, mode])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Start date" htmlFor="dm-date"><input id="dm-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} /></Field>
        <Field label="Years" htmlFor="dm-years"><input id="dm-years" type="number" value={years} onChange={(e) => setYears(Number(e.target.value))} className={inputClass} /></Field>
        <Field label="Months" htmlFor="dm-months"><input id="dm-months" type="number" value={months} onChange={(e) => setMonths(Number(e.target.value))} className={inputClass} /></Field>
        <Field label="Days" htmlFor="dm-days"><input id="dm-days" type="number" value={days} onChange={(e) => setDays(Number(e.target.value))} className={inputClass} /></Field>
      </div>
      {result ? (
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5">
          <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">{mode === 'add' ? 'Date plus interval' : 'Date minus interval'}</p>
          <p className="text-2xl font-extrabold text-blue-950">
            {result.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <p className="text-sm text-slate-600">
            {result.toISOString().slice(0, 10)} · day {Math.floor((result.getTime() - new Date(result.getFullYear(), 0, 0).getTime()) / 86_400_000)} of {result.getFullYear()}
          </p>
        </div>
      ) : (
        <Alert tone="error">Choose a valid start date.</Alert>
      )}
      <p className="text-xs text-slate-500">Month arithmetic follows calendar rules: 31 January plus one month becomes 3 March in a non-leap year, exactly as JavaScript’s date handling defines it.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ working days */
export function WorkingDaysTool() {
  const [from, setFrom] = useState(() => new Date().toISOString().slice(0, 10))
  const [to, setTo] = useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + 1)
    return d.toISOString().slice(0, 10)
  })
  const [includeSaturday, setIncludeSaturday] = useState(false)
  const [holidays, setHolidays] = useState('')

  const stats = useMemo(() => {
    const start = new Date(`${from}T00:00:00`)
    const end = new Date(`${to}T00:00:00`)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return null
    const holidaySet = new Set(
      holidays
        .split(/[\n,]/)
        .map((h) => h.trim())
        .filter(Boolean),
    )
    let calendar = 0
    let working = 0
    let weekend = 0
    let holidayCount = 0
    const cursor = new Date(start)
    while (cursor <= end) {
      calendar++
      const day = cursor.getDay()
      const iso = cursor.toISOString().slice(0, 10)
      const isWeekend = day === 0 || (day === 6 && !includeSaturday)
      if (isWeekend) weekend++
      else if (holidaySet.has(iso)) holidayCount++
      else working++
      cursor.setDate(cursor.getDate() + 1)
    }
    return { calendar, working, weekend, holidayCount }
  }, [from, to, includeSaturday, holidays])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="From" htmlFor="wd-from"><input id="wd-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} /></Field>
        <Field label="To" htmlFor="wd-to"><input id="wd-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} /></Field>
      </div>
      <Field label="Public holidays to exclude" htmlFor="wd-hol" hint="One date per line in YYYY-MM-DD format, or comma separated. Optional.">
        <textarea id="wd-hol" value={holidays} onChange={(e) => setHolidays(e.target.value)} rows={3} placeholder="2026-03-23" className="scroll-slim w-full rounded-xl border border-slate-300 p-3 font-mono text-xs" />
      </Field>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={includeSaturday} onChange={(e) => setIncludeSaturday(e.target.checked)} className="h-4 w-4" /> Count Saturdays as working days
      </label>
      {stats ? (
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { label: 'Working days', value: stats.working },
            { label: 'Calendar days', value: stats.calendar },
            { label: 'Weekend days', value: stats.weekend },
            { label: 'Holidays excluded', value: stats.holidayCount },
          ].map((row) => (
            <div key={row.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{row.label}</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">{row.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <Alert tone="error">The end date must be on or after the start date.</Alert>
      )}
      <p className="text-xs text-slate-500">Both dates are included in the count. Fridays are treated as working days unless you list them as holidays — adjust for your own weekend pattern.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ time zones */
const ZONES = ['Asia/Karachi', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Kolkata', 'Asia/Dhaka', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'Australia/Sydney', 'UTC']

export function TimeZoneTool() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [time, setTime] = useState('12:00')
  const [from, setFrom] = useState('Asia/Karachi')

  const instant = useMemo(() => {
    // Build a Date that represents the chosen wall-clock time in the chosen zone.
    const naive = new Date(`${date}T${time}:00Z`)
    if (Number.isNaN(naive.getTime())) return null
    const zoneString = naive.toLocaleString('en-US', { timeZone: from })
    const localString = naive.toLocaleString('en-US', { timeZone: 'UTC' })
    const diff = new Date(zoneString).getTime() - new Date(localString).getTime()
    return new Date(naive.getTime() - diff)
  }, [date, time, from])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date" htmlFor="tz-date"><input id="tz-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} /></Field>
        <Field label="Time" htmlFor="tz-time"><input id="tz-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} /></Field>
        <Field label="Time zone" htmlFor="tz-from">
          <select id="tz-from" value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass}>
            {ZONES.map((z) => <option key={z} value={z}>{z.replace('_', ' ')}</option>)}
          </select>
        </Field>
      </div>
      {instant ? (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <caption className="bg-slate-50 px-4 py-2 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">Same moment in other zones</caption>
            <tbody className="divide-y divide-slate-100">
              {ZONES.map((zone) => (
                <tr key={zone} className={zone === from ? 'bg-blue-50/60' : undefined}>
                  <th scope="row" className="px-4 py-2 text-left font-normal text-slate-600">{zone.replace('_', ' ')}</th>
                  <td className="px-4 py-2 text-right font-medium text-slate-900">
                    {instant.toLocaleString('en-GB', { timeZone: zone, dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Alert tone="error">Choose a valid date and time.</Alert>
      )}
      <p className="text-xs text-slate-500">Uses the IANA time-zone database built into your browser, so daylight-saving changes are handled automatically. A short list of zones is shown to keep the table readable.</p>
    </div>
  )
}
