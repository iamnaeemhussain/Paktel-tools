import { useState } from 'react'
import { Braces, Check, Copy, Minimize2, RotateCcw, Sparkles } from 'lucide-react'
import { Alert } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'

type Validation = { ok: true; type: string; keys?: number; items?: number } | { ok: false; message: string; line?: number; column?: number }

export function JsonFormatterTool() {
  const [input, setInput] = useState('')
  const [indent, setIndent] = useState(2)
  const [result, setResult] = useState('')
  const [validation, setValidation] = useState<Validation | null>(null)
  const [copied, setCopied] = useState(false)

  const describe = (value: unknown): Validation => {
    if (Array.isArray(value)) return { ok: true, type: 'array', items: value.length }
    if (value && typeof value === 'object') return { ok: true, type: 'object', keys: Object.keys(value as object).length }
    return { ok: true, type: typeof value }
  }

  const parse = (): { ok: boolean; value?: unknown } => {
    try {
      return { ok: true, value: JSON.parse(input) }
    } catch (err) {
      const message = (err as Error).message
      const posMatch = /position (\d+)/.exec(message)
      let line: number | undefined
      let column: number | undefined
      if (posMatch) {
        const pos = Number(posMatch[1])
        const before = input.slice(0, pos)
        line = before.split('\n').length
        column = pos - before.lastIndexOf('\n')
      }
      setValidation({ ok: false, message, line, column })
      return { ok: false }
    }
  }

  const format = () => {
    setResult('')
    const parsed = parse()
    if (!parsed.ok) return
    setValidation(describe(parsed.value))
    setResult(JSON.stringify(parsed.value, null, indent))
  }

  const minify = () => {
    setResult('')
    const parsed = parse()
    if (!parsed.ok) return
    setValidation(describe(parsed.value))
    setResult(JSON.stringify(parsed.value))
  }

  const validateOnly = () => {
    const parsed = parse()
    if (parsed.ok) setValidation(describe(parsed.value))
  }

  const copy = async () => {
    if (!result) return
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* ignore */
    }
  }

  const loadSample = () => {
    setInput('{"site":"Pak-Tel Digital Tools","free":true,"tools":["heic-to-jpg","merge-pdf"],"launched":null}')
    setValidation(null)
    setResult('')
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="json-input" className="text-sm font-medium text-slate-700">
              Your JSON
            </label>
            <button onClick={loadSample} className="text-xs font-medium text-blue-700 hover:underline">
              Load sample
            </button>
          </div>
          <textarea
            id="json-input"
            value={input}
            onChange={(e) => { setInput(e.target.value); setValidation(null) }}
            rows={14}
            spellCheck={false}
            placeholder='{"hello": "world"}'
            className="w-full resize-y rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-[13px] leading-relaxed text-slate-100 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Result</span>
            {result && (
              <button onClick={copy} className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
          <pre className="max-h-[336px] min-h-[336px] overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[13px] leading-relaxed text-slate-800">
            {result || <span className="text-slate-400">Formatted JSON appears here.</span>}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={format} disabled={!input.trim()}>
          <Braces className="h-4 w-4" aria-hidden="true" /> Format
        </Button>
        <Button variant="secondary" onClick={minify} disabled={!input.trim()}>
          <Minimize2 className="h-4 w-4" aria-hidden="true" /> Minify
        </Button>
        <Button variant="secondary" onClick={validateOnly} disabled={!input.trim()}>
          <Sparkles className="h-4 w-4" aria-hidden="true" /> Validate only
        </Button>
        <label className="ml-1 flex items-center gap-2 text-sm text-slate-600">
          Indent
          <select
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
            <option value={1}>1 space</option>
          </select>
        </label>
        <Button variant="ghost" onClick={() => { setInput(''); setResult(''); setValidation(null) }} disabled={!input}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
        </Button>
      </div>

      {validation?.ok && (
        <Alert tone="success">
          Valid JSON · {validation.type}
          {validation.keys !== undefined && ` with ${validation.keys} top-level key${validation.keys === 1 ? '' : 's'}`}
          {validation.items !== undefined && ` with ${validation.items} item${validation.items === 1 ? '' : 's'}`}
        </Alert>
      )}
      {validation && !validation.ok && (
        <Alert tone="error">
          Invalid JSON: {validation.message}
          {validation.line !== undefined && (
            <>
              {' '}
              — near line {validation.line}, column {validation.column}.
            </>
          )}
        </Alert>
      )}
      <p className="text-xs text-slate-500">
        Validation and formatting run in your browser. Nothing is sent to a server, so it is safe to paste configuration
        files and API responses — just avoid pasting live secrets you do not want in your clipboard history.
      </p>
    </div>
  )
}
