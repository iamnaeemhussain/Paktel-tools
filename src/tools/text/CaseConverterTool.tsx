import { useMemo, useState } from 'react'
import { Check, Copy, RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/Button'

const small = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'yet'])

export function CaseConverterTool() {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState<string | null>(null)

  const conversions = useMemo(() => {
    const words = text.toLowerCase().match(/[a-z0-9'’]+/g) ?? []
    return [
      { id: 'upper', label: 'UPPERCASE', value: text.toUpperCase() },
      { id: 'lower', label: 'lowercase', value: text.toLowerCase() },
      {
        id: 'title',
        label: 'Title Case',
        value: text
          .toLowerCase()
          .replace(/\b([a-z])/g, (c) => c.toUpperCase())
          .replace(/\b([A-Za-z])([A-Za-z'’]*)\b/g, (m, first, rest) =>
            small.has(`${first}${rest}`.toLowerCase()) && words.length > 2 ? `${first}${rest}`.toLowerCase() : m,
          ),
      },
      {
        id: 'sentence',
        label: 'Sentence case',
        value: (() => {
          const lower = text.toLowerCase()
          return lower.replace(/(^\s*|[.!?]\s+|\n\s*)([a-z])/g, (_m, pre, c) => pre + c.toUpperCase())
        })(),
      },
      {
        id: 'camel',
        label: 'camelCase',
        value: (() => {
          const parts = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
          return parts.map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1))).join('')
        })(),
      },
      {
        id: 'pascal',
        label: 'PascalCase',
        value: text
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter(Boolean)
          .map((p) => p[0].toUpperCase() + p.slice(1))
          .join(''),
      },
      {
        id: 'snake',
        label: 'snake_case',
        value: text
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, ''),
      },
      {
        id: 'kebab',
        label: 'kebab-case',
        value: text
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
      },
    ]
  }, [text])

  const copy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(id)
      setTimeout(() => setCopied(null), 1600)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="space-y-4">
      <label htmlFor="case-input" className="sr-only">
        Text to convert
      </label>
      <textarea
        id="case-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        placeholder="Paste text here to convert it into every common case instantly."
        className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {conversions.map((c) => (
          <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{c.label}</span>
              <button
                onClick={() => copy(c.id, c.value)}
                disabled={!text}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-40"
              >
                {copied === c.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied === c.id ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-1.5 max-h-24 overflow-auto break-words text-sm text-slate-700">{c.value || '—'}</p>
          </div>
        ))}
      </div>

      <Button variant="ghost" onClick={() => setText('')} disabled={!text}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
      </Button>
    </div>
  )
}
