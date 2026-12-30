import { useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/Button'

const LIMITS = [
  { label: 'X (Twitter) post', limit: 280 },
  { label: 'X post with URL penalty', limit: 257 },
  { label: 'SMS (single message)', limit: 160 },
  { label: 'Meta description (recommended)', limit: 160 },
  { label: 'SEO title tag (recommended)', limit: 60 },
  { label: 'Google Ads headline', limit: 30 },
  { label: 'Google Ads description', limit: 90 },
  { label: 'LinkedIn post (recommended)', limit: 3000 },
]

export function CharacterCounterTool() {
  const [text, setText] = useState('')
  const stats = useMemo(() => {
    const chars = text.length
    const noSpaces = text.replace(/\s/g, '').length
    const words = text.trim() ? text.trim().split(/\s+/).length : 0
    return { chars, noSpaces, words }
  }, [text])

  return (
    <div className="space-y-4">
      <label htmlFor="char-input" className="sr-only">
        Text to count
      </label>
      <textarea
        id="char-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={9}
        placeholder="Type or paste text to see character counts and platform limits."
        className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
      />

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Characters', value: stats.chars },
          { label: 'Without spaces', value: stats.noSpaces },
          { label: 'Words', value: stats.words },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-center">
            <div className="text-2xl font-bold tabular-nums text-slate-900">{s.value.toLocaleString()}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Platform limits</h2>
        <ul className="mt-2 space-y-2">
          {LIMITS.map((l) => {
            const remaining = l.limit - stats.chars
            const pct = Math.min(100, (stats.chars / l.limit) * 100)
            const over = remaining < 0
            return (
              <li key={l.label} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-700">{l.label}</span>
                  <span className={`shrink-0 tabular-nums ${over ? 'font-semibold text-rose-700' : 'text-slate-500'}`}>
                    {over ? `${Math.abs(remaining)} over` : `${remaining} left`} / {l.limit}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${over ? 'bg-rose-500' : pct > 85 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${pct}%` }}
                    role="progressbar"
                    aria-valuenow={Math.round(pct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${l.label} usage`}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <Button variant="ghost" onClick={() => setText('')} disabled={!text}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear text
      </Button>
    </div>
  )
}
