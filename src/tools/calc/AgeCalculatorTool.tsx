import { useMemo, useState } from 'react'
import { Cake, Check, Copy, PartyPopper } from 'lucide-react'
import { Alert, Field, Stat, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { daysInMonth, diffYMD, formatLongDate, parseDateInput, toInputValue, totalDays } from './dateMath'

export function AgeCalculatorTool() {
  const today = new Date()
  const [dob, setDob] = useState('')
  const [asOf, setAsOf] = useState(toInputValue(today))
  const [copied, setCopied] = useState(false)

  const result = useMemo(() => {
    const birth = parseDateInput(dob)
    const ref = parseDateInput(asOf) ?? today
    if (!birth || !ref) return null
    if (birth > ref) return { error: 'Date of birth is after the reference date. Check the two dates.' } as const
    const ymd = diffYMD(birth, ref)
    const total = totalDays(birth, ref)
    let next = new Date(ref.getFullYear(), birth.getMonth(), Math.min(birth.getDate(), daysInMonth(ref.getFullYear(), birth.getMonth())))
    if (next < ref) {
      const nextYear = ref.getFullYear() + 1
      next = new Date(nextYear, birth.getMonth(), Math.min(birth.getDate(), daysInMonth(nextYear, birth.getMonth())))
    }
    const daysUntil = totalDays(ref, next)
    // On the birthday itself the age has already been counted, so "turning" equals ymd.years.
    const turning = daysUntil === 0 ? ymd.years : ymd.years + 1
    return {
      ymd,
      total,
      weeks: Math.floor(total / 7),
      months: ymd.years * 12 + ymd.months,
      hours: total * 24,
      next,
      daysUntil,
      turning,
      bornOn: birth.toLocaleDateString('en-GB', { weekday: 'long' }),
      nextIsToday: daysUntil === 0,
      error: null,
    } as const
  }, [dob, asOf])

  const copySummary = async () => {
    if (!result || result.error) return
    const text = `Age: ${result.ymd.years} years, ${result.ymd.months} months, ${result.ymd.days} days (${result.total.toLocaleString()} days). Next birthday: ${formatLongDate(result.next!)} in ${result.daysUntil} day(s). Calculated with pak-tel.com/age-calculator/`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of birth" htmlFor="dob">
          <input id="dob" type="date" value={dob} max={asOf} onChange={(e) => setDob(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Calculate age as of" htmlFor="asof" hint="Defaults to today. Change it for a historical or future date.">
          <input id="asof" type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className={inputClass} />
        </Field>
      </div>

      {!dob && <Alert tone="info">Enter a date of birth to see your exact age, total days lived and next birthday.</Alert>}

      {result?.error && <Alert tone="error">{result.error}</Alert>}

      {result && !result.error && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-5">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-blue-700">
              <Cake className="h-4 w-4" aria-hidden="true" /> Your age
            </div>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              {result.ymd.years} years, {result.ymd.months} month{result.ymd.months === 1 ? '' : 's'}, {result.ymd.days} day
              {result.ymd.days === 1 ? '' : 's'}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              You were born on a {result.bornOn}. You have lived {result.total.toLocaleString()} days.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total days" value={result.total.toLocaleString()} />
            <Stat label="Total weeks" value={result.weeks.toLocaleString()} />
            <Stat label="Total months" value={result.months.toLocaleString()} />
            <Stat label="Total hours" value={result.hours.toLocaleString()} />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="flex items-center gap-2 font-semibold text-amber-900">
              <PartyPopper className="h-4 w-4" aria-hidden="true" />
              {result.nextIsToday ? 'Happy birthday!' : `Next birthday: ${formatLongDate(result.next!)}`}
            </p>
            <p className="mt-1 text-sm text-amber-900/80">
              {result.nextIsToday
                ? `You turn ${result.turning} today.`
                : `${result.daysUntil} day${result.daysUntil === 1 ? '' : 's'} to go — you will turn ${result.turning}.`}
            </p>
          </div>

          <Button variant="secondary" onClick={copySummary}>
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copied to clipboard' : 'Copy result as text'}
          </Button>

          <p className="text-xs text-slate-500">
            Calculated using calendar months, so Feb 29 birthdays roll to Feb 28 in non-leap years. Both dates are treated
            as whole days in your device's time zone.
          </p>
        </div>
      )}
    </div>
  )
}
