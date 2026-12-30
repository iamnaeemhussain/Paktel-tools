import { useMemo, useState } from 'react'
import { Copy, Check, RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { analyse } from './TextStats'

export function WordCounterTool() {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const stats = useMemo(() => analyse(text), [text])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard permissions may be denied */
    }
  }

  const primary = [
    { label: 'Words', value: stats.words },
    { label: 'Characters', value: stats.characters },
    { label: 'Characters (no spaces)', value: stats.charactersNoSpaces },
    { label: 'Sentences', value: stats.sentences },
    { label: 'Paragraphs', value: stats.paragraphs },
  ]

  return (
    <div className="space-y-4">
      <label htmlFor="word-input" className="sr-only">
        Text to analyse
      </label>
      <textarea
        id="word-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        placeholder="Paste or type your text here. Counts update as you type."
        className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {primary.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-center">
            <div className="text-2xl font-bold tabular-nums text-slate-900">{s.value.toLocaleString()}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-3">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Reading time</div>
          <div className="text-lg font-bold text-slate-900">{stats.readingTime}</div>
          <div className="text-xs text-slate-500">at 220 words / minute</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-3">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Speaking time</div>
          <div className="text-lg font-bold text-slate-900">{stats.speakingTime}</div>
          <div className="text-xs text-slate-500">at 130 words / minute</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-3">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Lines</div>
          <div className="text-lg font-bold text-slate-900">{stats.lines}</div>
          <div className="text-xs text-slate-500">including blank lines</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={copy} disabled={!text}>
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy text'}
        </Button>
        <Button variant="ghost" onClick={() => setText('')} disabled={!text}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
        </Button>
      </div>
      <p className="text-xs text-slate-500">
        Your text never leaves this page. Counting runs in JavaScript on your device — we do not transmit, store or log
        anything you type.
      </p>
    </div>
  )
}
