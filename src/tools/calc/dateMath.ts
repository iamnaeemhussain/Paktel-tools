export function parseDateInput(value: string): Date | null {
  if (!value) return null
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return null
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return date
}

export function toInputValue(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

/** Whole years / months / days between two local dates (to >= from). */
export function diffYMD(from: Date, to: Date) {
  let years = to.getFullYear() - from.getFullYear()
  let months = to.getMonth() - from.getMonth()
  let days = to.getDate() - from.getDate()

  if (days < 0) {
    months -= 1
    const prevMonth = to.getMonth() === 0 ? 11 : to.getMonth() - 1
    const prevYear = to.getMonth() === 0 ? to.getFullYear() - 1 : to.getFullYear()
    days += daysInMonth(prevYear, prevMonth)
  }
  if (months < 0) {
    years -= 1
    months += 12
  }
  return { years, months, days }
}

export function totalDays(from: Date, to: Date) {
  const ms = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  return Math.round(ms / 86_400_000)
}

export function addYears(date: Date, years: number) {
  const d = new Date(date)
  const targetDay = Math.min(date.getDate(), daysInMonth(date.getFullYear() + years, date.getMonth()))
  d.setFullYear(date.getFullYear() + years, date.getMonth(), targetDay)
  return d
}

export function formatLongDate(date: Date, locale = 'en-GB') {
  return date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
