import { useMemo, useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob } from '../../lib/utils'
import { parseCsv } from '../../lib/csv'

function useCopy() {
  const [copied, setCopied] = useState(false)
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked */
    }
  }
  return { copied, copy }
}

function Output({ value, label, language = 'text' }: { value: string; label: string; language?: string }) {
  const { copied, copy } = useCopy()
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={`out-${language}`} className="text-sm font-medium text-slate-700">{label}</label>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => copy(value)}>
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />} {copied ? 'Copied' : 'Copy'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => downloadBlob(new Blob([value], { type: 'text/plain;charset=utf-8' }), 'pak-tel-output.txt')}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Save
          </Button>
        </div>
      </div>
      <textarea id={`out-${language}`} readOnly value={value} rows={12} className="scroll-slim w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs" />
    </div>
  )
}

/* --------------------------------------------------- base64 / url / entities / hex */
type CodecMode = 'base64-encode' | 'base64-decode' | 'url-encode' | 'url-decode' | 'html-encode' | 'html-decode' | 'hex-encode' | 'hex-decode' | 'binary-encode' | 'binary-decode' | 'rot13'

export function CodecTool({ mode }: { mode: CodecMode }) {
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const output = useMemo(() => {
    setError(null)
    if (!input) return ''
    try {
      switch (mode) {
        case 'base64-encode':
          return btoa(String.fromCharCode(...new TextEncoder().encode(input)))
        case 'base64-decode': {
          const binary = atob(input.replace(/\s+/g, ''))
          const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
          return new TextDecoder().decode(bytes)
        }
        case 'url-encode':
          return encodeURIComponent(input)
        case 'url-decode':
          return decodeURIComponent(input)
        case 'html-encode':
          return input.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
        case 'html-decode': {
          const el = document.createElement('textarea')
          el.innerHTML = input
          return el.value
        }
        case 'hex-encode':
          return [...new TextEncoder().encode(input)].map((b) => b.toString(16).padStart(2, '0')).join(' ')
        case 'hex-decode': {
          const clean = input.replace(/[^0-9a-f]/gi, '')
          if (clean.length % 2) throw new Error('Hex input has an odd number of digits.')
          return new TextDecoder().decode(Uint8Array.from(clean.match(/.{2}/g) ?? [], (b) => parseInt(b, 16)))
        }
        case 'binary-encode':
          return [...new TextEncoder().encode(input)].map((b) => b.toString(2).padStart(8, '0')).join(' ')
        case 'binary-decode': {
          const bits = input.replace(/[^01]/g, '')
          if (bits.length % 8) throw new Error('Binary input is not a multiple of 8 bits.')
          return new TextDecoder().decode(Uint8Array.from(bits.match(/.{8}/g) ?? [], (b) => parseInt(b, 2)))
        }
        case 'rot13':
          return input.replace(/[a-z]/gi, (c) => {
            const base = c <= 'Z' ? 65 : 97
            return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base)
          })
      }
    } catch {
      setError(
        mode.includes('decode')
          ? 'That input is not valid for this decoder. Check for missing characters or the wrong encoding.'
          : 'That text could not be encoded. Emoji and other non-Latin characters may need the UTF-8 aware version.',
      )
      return ''
    }
  }, [input, mode])

  const decodeMode = mode.includes('decode')

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="codec-in" className="text-sm font-medium text-slate-700">{decodeMode ? 'Encoded input' : 'Plain text'}</label>
        <textarea
          id="codec-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={9}
          placeholder={decodeMode ? 'Paste the encoded value here…' : 'Type or paste text to encode…'}
          className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
        />
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <Output value={output} label={decodeMode ? 'Decoded text' : 'Encoded output'} />
      <p className="text-xs text-slate-500">Everything is computed in JavaScript inside this tab. Nothing is transmitted.</p>
    </div>
  )
}

/* --------------------------------------------------- JSON <-> CSV */
export function JsonCsvTool({ direction }: { direction: 'json-to-csv' | 'csv-to-json' }) {
  const [input, setInput] = useState('')
  const [delimiter, setDelimiter] = useState(',')
  const [error, setError] = useState<string | null>(null)

  const output = useMemo(() => {
    setError(null)
    if (!input.trim()) return ''
    try {
      if (direction === 'json-to-csv') {
        const parsed = JSON.parse(input)
        const rows: Record<string, unknown>[] = Array.isArray(parsed) ? parsed : [parsed]
        if (!rows.length) return ''
        const headers = [...new Set(rows.flatMap((r) => Object.keys(r)))]
        const escape = (v: unknown) => {
          if (v === null || v === undefined) return ''
          const s = typeof v === 'object' ? JSON.stringify(v) : String(v)
          return /["\n,\t]/.test(s) || s.includes(delimiter) ? `"${s.replace(/"/g, '""')}"` : s
        }
        return [headers.join(delimiter), ...rows.map((r) => headers.map((h) => escape(r[h])).join(delimiter))].join('\n')
      }
      const rows = parseCsv(input, delimiter)
      if (!rows.length) return ''
      const [head, ...body] = rows
      const objects = body.map((row) => Object.fromEntries(head.map((h, i) => [h.trim() || `column_${i + 1}`, row[i] ?? ''])))
      return JSON.stringify(objects, null, 2)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The input could not be parsed.')
      return ''
    }
  }, [input, direction, delimiter])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Delimiter" htmlFor="csv-delim">
          <select id="csv-delim" value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className={inputClass}>
            <option value=",">Comma ( , )</option>
            <option value=";">Semicolon ( ; )</option>
            <option value={'\t'}>Tab</option>
            <option value="|">Pipe ( | )</option>
          </select>
        </Field>
      </div>
      <div>
        <label htmlFor="csv-in" className="text-sm font-medium text-slate-700">{direction === 'json-to-csv' ? 'JSON input' : 'CSV input'}</label>
        <textarea
          id="csv-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={10}
          placeholder={direction === 'json-to-csv' ? '[{"name":"Ayesha","city":"Lahore"}]' : 'name,city\nAyesha,Lahore'}
          className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
        />
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <Output value={output} label={direction === 'json-to-csv' ? 'CSV output' : 'JSON output'} />
      <p className="text-xs text-slate-500">
        {direction === 'json-to-csv'
          ? 'Nested objects are flattened into a single JSON cell. Keys are read from every row, so inconsistent records still export completely.'
          : 'The first row is used as the header. Quoted fields, embedded commas and line breaks inside quotes are handled.'}
      </p>
    </div>
  )
}

/* --------------------------------------------------- JSON <-> YAML */
export function JsonYamlTool({ direction }: { direction: 'json-to-yaml' | 'yaml-to-json' }) {
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const output = useMemo(() => {
    setError(null)
    if (!input.trim()) return ''
    try {
      if (direction === 'json-to-yaml') {
        return toYaml(JSON.parse(input))
      }
      return JSON.stringify(fromYaml(input), null, 2)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The input could not be parsed.')
      return ''
    }
  }, [input, direction])

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="jy-in" className="text-sm font-medium text-slate-700">{direction === 'json-to-yaml' ? 'JSON' : 'YAML'}</label>
        <textarea id="jy-in" value={input} onChange={(e) => setInput(e.target.value)} rows={10} className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" placeholder={direction === 'json-to-yaml' ? '{"name":"Pak-Tel","tools":600}' : 'name: Pak-Tel\ntools: 600'} />
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <Output value={output} label={direction === 'json-to-yaml' ? 'YAML output' : 'JSON output'} />
    </div>
  )
}

/** Minimal, dependency-free YAML serialiser for typical data structures. */
function toYaml(value: unknown, indent = 0): string {
  const pad = ' '.repeat(indent)
  if (Array.isArray(value)) {
    if (!value.length) return `${pad}[]`
    return value
      .map((v) => {
        if (v === null || typeof v !== 'object') return `${pad}- ${scalar(v)}`
        const nested = toYaml(v, indent + 2).split('\n')
        return `${pad}- ${nested[0].trimStart()}\n${nested.slice(1).join('\n')}`
      })
      .join('\n')
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    if (!entries.length) return `${pad}{}`
    return entries
      .map(([k, v]) => {
        if (v === null || typeof v !== 'object' || (Array.isArray(v) && !v.length)) return `${pad}${k}: ${scalar(v)}`
        return `${pad}${k}:\n${toYaml(v, indent + 2)}`
      })
      .join('\n')
  }
  return `${pad}${scalar(value)}`
}

function scalar(v: unknown) {
  if (v === null) return 'null'
  if (typeof v === 'string') return /[:#\n'"]/.test(v) || v === '' ? JSON.stringify(v) : v
  return String(v)
}

/** Minimal YAML subset parser (mappings, sequences, scalars, nesting). */
function fromYaml(text: string): unknown {
  const lines = text
    .replace(/\t/g, '  ')
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .filter((l) => l.trim() !== '' && !/^\s*#/.test(l))
    .map((l) => ({ indent: l.match(/^ */)!.length, content: l.trim(), raw: l }))

  let i = 0
  const parseBlock = (indent: number): unknown => {
    const isSeq = lines[i]?.content.startsWith('- ')
    if (isSeq) {
      const arr: unknown[] = []
      while (i < lines.length && lines[i].indent === indent && lines[i].content.startsWith('- ')) {
        const rest = lines[i].content.slice(2).trim()
        i++
        if (!rest) arr.push(parseBlock(lines[i]?.indent ?? indent + 2))
        else if (/^[^:]+:(\s|$)/.test(rest)) {
          const [k, ...v] = rest.split(':')
          const obj: Record<string, unknown> = { [k.trim()]: v.join(':').trim() ? parseScalar(v.join(':').trim()) : null }
          while (i < lines.length && lines[i].indent > indent) {
            const child = lines[i]
            const [ck, ...cv] = child.content.split(':')
            i++
            obj[ck.trim()] = cv.join(':').trim() ? parseScalar(cv.join(':').trim()) : parseBlock(lines[i]?.indent ?? indent + 4)
          }
          arr.push(obj)
        } else arr.push(parseScalar(rest))
      }
      return arr
    }
    const obj: Record<string, unknown> = {}
    while (i < lines.length && lines[i].indent === indent) {
      const [k, ...rest] = lines[i].content.split(':')
      const inline = rest.join(':').trim()
      i++
      if (inline) obj[k.trim()] = parseScalar(inline)
      else obj[k.trim()] = i < lines.length && lines[i].indent > indent ? parseBlock(lines[i].indent) : null
    }
    return obj
  }
  return parseBlock(lines[0]?.indent ?? 0)
}

function parseScalar(raw: string): unknown {
  const v = raw.trim()
  if (/^".*"$/.test(v) || /^'.*'$/.test(v)) return v.slice(1, -1)
  if (v === 'true' || v === 'false') return v === 'true'
  if (v === 'null' || v === '~') return null
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v)
  if (/^\[.*\]$/.test(v)) {
    const inner = v.slice(1, -1).trim()
    return inner ? inner.split(',').map((s) => parseScalar(s)) : []
  }
  return v
}

/* --------------------------------------------------- markdown / html */
export function MarkdownPreviewTool() {
  const [input, setInput] = useState('# Hello\n\nPaste **Markdown** and see the rendered HTML.\n\n- lists\n- tables\n- links')
  const [html, setHtml] = useState('')
  const [error, setError] = useState<string | null>(null)

  const render = async () => {
    setError(null)
    try {
      const [{ marked }, { default: DOMPurify }] = await Promise.all([import('marked'), import('dompurify')])
      const raw = await marked.parse(input, { gfm: true, breaks: true })
      setHtml(DOMPurify.sanitize(raw))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Markdown could not be rendered.')
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="md-in" className="text-sm font-medium text-slate-700">Markdown</label>
        <textarea id="md-in" value={input} onChange={(e) => setInput(e.target.value)} rows={11} className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={render}>Render preview</Button>
        <Button variant="secondary" onClick={() => setInput('')}>Clear</Button>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {html && (
        <>
          <div className="prose-tool rounded-xl border border-slate-200 bg-white p-5" dangerouslySetInnerHTML={{ __html: html }} />
          <Output value={html} label="Sanitised HTML output" />
        </>
      )}
      <p className="text-xs text-slate-500">Output is sanitised with DOMPurify, so pasted scripts and event handlers cannot run.</p>
    </div>
  )
}

export function HtmlToMarkdownTool() {
  const [input, setInput] = useState('<h1>Title</h1>\n<p>Hello <strong>world</strong>.</p>')
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const convert = async () => {
    setError(null)
    try {
      const TurndownService = (await import('turndown')).default
      const service = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' })
      setOutput(service.turndown(input))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'HTML could not be converted.')
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="html-in" className="text-sm font-medium text-slate-700">HTML</label>
        <textarea id="html-in" value={input} onChange={(e) => setInput(e.target.value)} rows={11} className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
      </div>
      <Button onClick={convert}>Convert to Markdown</Button>
      {error && <Alert tone="error">{error}</Alert>}
      <Output value={output} label="Markdown output" />
    </div>
  )
}

export function XmlFormatterTool() {
  const [input, setInput] = useState('<root><item id="1">Hello</item></root>')
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const format = (minify: boolean) => {
    setError(null)
    try {
      const doc = new DOMParser().parseFromString(input, 'application/xml')
      const parseError = doc.querySelector('parsererror')
      if (parseError) throw new Error('This is not valid XML. Check for unclosed tags or stray angle brackets.')
      if (minify) {
        setOutput(new XMLSerializer().serializeToString(doc).replace(/>\s+</g, '><'))
        return
      }
      const serialized = new XMLSerializer().serializeToString(doc)
      let depth = 0
      const lines = serialized.replace(/>\s*</g, '>\n<').split('\n')
      setOutput(
        lines
          .map((line) => {
            if (/^<\/[^>]+>$/.test(line)) depth = Math.max(0, depth - 1)
            const padded = '  '.repeat(depth) + line
            if (/^<[^!?/][^>]*[^/]>$/.test(line)) depth++
            return padded
          })
          .join('\n'),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The XML could not be parsed.')
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="xml-in" className="text-sm font-medium text-slate-700">XML</label>
        <textarea id="xml-in" value={input} onChange={(e) => setInput(e.target.value)} rows={11} className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => format(false)}>Format XML</Button>
        <Button variant="secondary" onClick={() => format(true)}>Minify XML</Button>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <Output value={output} label="Result" />
      <p className="text-xs text-slate-500">Comments in the source are removed by the browser’s XML parser, which is a standard XML feature.</p>
    </div>
  )
}
