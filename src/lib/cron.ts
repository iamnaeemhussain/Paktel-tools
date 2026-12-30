export const CRON_UNITS = [
  { label: 'minute', min: 0, max: 59 },
  { label: 'hour', min: 0, max: 23 },
  { label: 'day of month', min: 1, max: 31 },
  { label: 'month', min: 1, max: 12 },
  { label: 'day of week', min: 0, max: 6 },
]

export function describeCron(expr: string): { error?: string; text?: string; parts?: { raw: string; text: string }[] } {
  const fields = expr.trim().split(/\s+/)
  if (fields.length === 6) fields.shift()
  if (fields.length !== 5) return { error: 'A cron expression needs 5 fields: minute hour day-of-month month day-of-week.' }
  const parts: { raw: string; text: string }[] = []
  for (let i = 0; i < 5; i++) {
    const raw = fields[i]
    const unit = CRON_UNITS[i]
    if (!/^[\d*/,+-]+$/.test(raw)) return { error: `Field ${i + 1} (“${raw}”) contains characters cron does not allow.` }
    parts.push({ raw, text: describeField(raw, unit.label, unit.min, unit.max) })
  }
  return { text: parts.map((p) => p.text).join(', '), parts }
}

export function describeField(raw: string, label: string, min: number, max: number): string {
  if (raw === '*') return `every ${label}`
  const list = raw.split(',').map((chunk) => {
    const [range, step] = chunk.split('/')
    const stepText = step ? ` every ${step} ${label}s` : ''
    if (range === '*') return `every ${label}${stepText}`
    if (range.includes('-')) {
      const [a, b] = range.split('-')
      return `${label} ${a} to ${b}${stepText}`
    }
    return `${label} ${range}${stepText}`
  })
  const clamped = list.join(' and ')
  const numbers = raw.match(/\d+/g)?.map(Number) ?? []
  if (numbers.some((n) => n < min || n > max)) return `${clamped} (note: values should be between ${min} and ${max})`
  return clamped
}
