import { useMemo, useState } from 'react'
import { Field, Stat, inputClass } from '../../components/tools/ToolUI'
import { diffYMD, parseDateInput, toInputValue, totalDays } from './dateMath'

export function DateDurationCalculatorTool() {
  const today = toInputValue(new Date())
  const [start, setStart] = useState(today)
  const [end, setEnd] = useState(today)
  const [includeEnd, setIncludeEnd] = useState(false)

  const result = useMemo(() => {
    const a = parseDateInput(start)
    const b = parseDateInput(end)
    if (!a || !b) return null
    const [from, to] = a <= b ? [a, b] : [b, a]
    const days = totalDays(from, to) + (includeEnd ? 1 : 0)
    let business = 0
    const cursor = new Date(from)
    const limit = includeEnd ? totalDays(from, to) : totalDays(from, to) - 1
    for (let i = 0; i <= limit; i++) {
      const day = cursor.getDay()
      if (day !== 0 && day !== 6) business++
      cursor.setDate(cursor.getDate() + 1)
    }
    return { from, to, days, business, ymd: diffYMD(from, to), reversed: a > b }
  }, [start, end, includeEnd])

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date" htmlFor="dur-start">
          <input id="dur-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
        </Field>
        <Field label="End date" htmlFor="dur-end">
          <input id="dur-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={includeEnd} onChange={(e) => setIncludeEnd(e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
        Include the end date in the count
      </label>

      {result && (
        <>
          {result.reversed && (
            <p className="text-sm text-slate-500">The dates were swapped so the earlier date is used as the start.</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Calendar days" value={result.days.toLocaleString()} />
            <Stat label="Weeks" value={`${Math.floor(result.days / 7)}${result.days % 7 ? ` + ${result.days % 7}d` : ''}`} />
            <Stat label="Years, months, days" value={`${result.ymd.years}y ${result.ymd.months}m ${result.ymd.days}d`} />
            <Stat label="Weekdays (Mon–Fri)" value={result.business.toLocaleString()} />
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <p>
              From {result.from.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} to{' '}
              {result.to.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Weekday count ignores public holidays, which vary by country. Hours are not included — both dates are treated
              as whole days.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
