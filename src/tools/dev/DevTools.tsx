import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, RefreshCw } from 'lucide-react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { md5 } from '../../lib/md5'
import { CRON_UNITS, describeCron } from '../../lib/cron'

function useCopied() {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      /* ignore */
    }
  }
  return { copied, copy }
}

function Row({ label, value }: { label: string; value: string }) {
  const { copied, copy } = useCopied()
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
      <span className="w-24 shrink-0 text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</span>
      <code className="min-w-0 flex-1 overflow-x-auto font-mono text-sm text-slate-900">{value || '—'}</code>
      <Button size="sm" variant="ghost" onClick={() => copy(value, label)} aria-label={`Copy ${label}`}>
        {copied === label ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      </Button>
    </div>
  )
}

function CopyRow({ value, label }: { value: string; label: string }) {
  const { copied, copy } = useCopied()
  return (
    <Button variant="secondary" onClick={() => copy(value, label)} disabled={!value}>
      {copied === label ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} {copied === label ? 'Copied' : label}
    </Button>
  )
}

/* ------------------------------------------------------------------ hashes */
export function HashTool() {
  const [input, setInput] = useState('')
  const [upper, setUpper] = useState(false)
  const [hashes, setHashes] = useState<Record<string, string>>({})

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      const bytes = new TextEncoder().encode(input)
      const result: Record<string, string> = { md5: md5(input) }
      for (const algo of ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']) {
        const digest = await crypto.subtle.digest(algo, bytes)
        result[algo] = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
      }
      if (!cancelled) setHashes(result)
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [input])

  const fmt = (v?: string) => (v ? (upper ? v.toUpperCase() : v) : '')

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="hash-in" className="text-sm font-medium text-slate-700">Text to hash</label>
        <textarea id="hash-in" value={input} onChange={(e) => setInput(e.target.value)} rows={6} placeholder="Type or paste anything…" className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} className="h-4 w-4" /> Uppercase output
      </label>
      <div className="space-y-2">
        {['md5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'].map((algo) => (
          <Row key={algo} label={algo} value={fmt(hashes[algo])} />
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Hashes are one-way. MD5 and SHA-1 are fine for checksums but must not be used for passwords or signatures — use SHA-256 or stronger. Hashing runs locally with the browser’s Web Crypto API.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ UUIDs */
function uuidv4() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function UuidTool() {
  const [count, setCount] = useState(10)
  const [upper, setUpper] = useState(false)
  const [braces, setBraces] = useState(false)
  const [list, setList] = useState<string[]>(() => Array.from({ length: 10 }, uuidv4))

  const generate = () => setList(Array.from({ length: Math.min(500, Math.max(1, count)) }, uuidv4))
  const text = list
    .map((v) => {
      let out = upper ? v.toUpperCase() : v
      if (braces) out = `{${out}}`
      return out
    })
    .join('\n')

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="How many" htmlFor="uuid-count">
          <input id="uuid-count" type="number" min={1} max={500} value={count} onChange={(e) => setCount(Number(e.target.value))} className={inputClass} />
        </Field>
        <Field label="Options" htmlFor="uuid-upper">
          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-2 text-sm text-slate-700"><input id="uuid-upper" type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} className="h-4 w-4" /> Uppercase</label>
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={braces} onChange={(e) => setBraces(e.target.checked)} className="h-4 w-4" /> Wrap in braces</label>
          </div>
        </Field>
        <div className="flex items-end">
          <Button onClick={generate}><RefreshCw className="h-4 w-4" aria-hidden="true" /> Generate</Button>
        </div>
      </div>
      <textarea readOnly value={text} rows={12} aria-label="Generated UUIDs" className="scroll-slim w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-sm" />
      <CopyRow value={text} label="Copy all" />
      <p className="text-xs text-slate-500">Version 4 UUIDs use <code>crypto.randomUUID()</code> or <code>crypto.getRandomValues()</code> — 122 random bits, generated offline.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ passwords */
export function PasswordTool() {
  const [length, setLength] = useState(20)
  const [sets, setSets] = useState({ lower: true, upper: true, digits: true, symbols: true })
  const [exclude, setExclude] = useState(true)
  const [password, setPassword] = useState('')
  const [counter, setCounter] = useState(0)

  const alphabet = useMemo(() => {
    let pool = ''
    if (sets.lower) pool += 'abcdefghijklmnopqrstuvwxyz'
    if (sets.upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    if (sets.digits) pool += '0123456789'
    if (sets.symbols) pool += '!@#$%^&*()-_=+[]{};:,.?/'
    if (exclude) pool = pool.replace(/[Il1O0o]/g, '')
    return pool
  }, [sets, exclude])

  const generate = () => {
    if (!alphabet) {
      setPassword('')
      return
    }
    const bytes = crypto.getRandomValues(new Uint32Array(length))
    setPassword([...bytes].map((n) => alphabet[n % alphabet.length]).join(''))
    setCounter((c) => c + 1)
  }

  useEffect(() => {
    if (!password && alphabet) {
      const bytes = crypto.getRandomValues(new Uint32Array(20))
      setPassword([...bytes].map((n) => alphabet[n % alphabet.length]).join(''))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const entropy = alphabet ? Math.round(length * Math.log2(alphabet.length)) : 0
  const strength = entropy >= 128 ? 'Very strong' : entropy >= 80 ? 'Strong' : entropy >= 60 ? 'Reasonable' : 'Weak'

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <code className="min-w-0 flex-1 overflow-x-auto font-mono text-lg tracking-wide text-slate-900">{password || 'Select at least one character set'}</code>
        <CopyRow key={counter} value={password} label="Copy" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`Length — ${length} characters`} htmlFor="pw-len">
          <input id="pw-len" type="range" min={6} max={64} value={length} onChange={(e) => setLength(Number(e.target.value))} className="w-full accent-blue-600" />
        </Field>
        <Field label="Character sets" htmlFor="pw-sets">
          <div className="grid grid-cols-2 gap-1">
            {([['lower', 'a–z'], ['upper', 'A–Z'], ['digits', '0–9'], ['symbols', '!@#$']] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm text-slate-700">
                <input id={key === 'lower' ? 'pw-sets' : undefined} type="checkbox" checked={sets[key]} onChange={(e) => setSets({ ...sets, [key]: e.target.checked })} className="h-4 w-4" />
                {label}
              </label>
            ))}
          </div>
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={exclude} onChange={(e) => setExclude(e.target.checked)} className="h-4 w-4" /> Avoid look-alike characters (I l 1 O 0 o)
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={generate}><RefreshCw className="h-4 w-4" aria-hidden="true" /> Generate new password</Button>
        <span className="text-sm text-slate-600">Entropy ≈ <strong>{entropy} bits</strong> · {strength}</span>
      </div>
      <p className="text-xs text-slate-500">
        Passwords come from <code>crypto.getRandomValues</code> and are never stored, logged or transmitted. Save yours in a password manager.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ JWT */
export function JwtTool() {
  const [token, setToken] = useState('')

  const decoded = useMemo(() => {
    const trimmed = token.trim()
    if (!trimmed) return null
    const parts = trimmed.split('.')
    if (parts.length < 2) return { error: 'A JWT has three dot-separated parts: header.payload.signature' }
    try {
      const dec = (s: string) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))))
      const header = dec(parts[0])
      const payload = dec(parts[1])
      const exp = typeof payload.exp === 'number' ? new Date(payload.exp * 1000) : null
      return { header, payload, exp, expired: exp ? exp.getTime() < Date.now() : null }
    } catch {
      return { error: 'This token could not be decoded. Check that it is a complete JWT and not truncated.' }
    }
  }, [token])

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="jwt-in" className="text-sm font-medium text-slate-700">JWT</label>
        <textarea id="jwt-in" value={token} onChange={(e) => setToken(e.target.value)} rows={5} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…" className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
      </div>
      {decoded && 'error' in decoded && <Alert tone="error">{decoded.error}</Alert>}
      {decoded && !('error' in decoded) && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Algorithm</p>
              <p className="font-mono text-sm text-slate-900">{String(decoded.header.alg ?? 'unknown')}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Expires</p>
              <p className="text-sm text-slate-900">{decoded.exp ? decoded.exp.toISOString() : 'No exp claim'}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Status</p>
              <p className={`text-sm font-semibold ${decoded.expired ? 'text-rose-600' : 'text-emerald-600'}`}>
                {decoded.expired === null ? 'Unknown' : decoded.expired ? 'Expired' : 'Not expired'}
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {(['header', 'payload'] as const).map((part) => (
              <div key={part}>
                <p className="mb-1 text-sm font-medium text-slate-700 capitalize">{part}</p>
                <pre className="scroll-slim max-h-72 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs">{JSON.stringify(decoded[part], null, 2)}</pre>
              </div>
            ))}
          </div>
          <Alert tone="warn">
            Decoding does not verify the signature. Anyone can read or craft a JWT payload — never trust a token until your server verifies it with the signing key.
          </Alert>
        </>
      )}
      <p className="text-xs text-slate-500">Tokens are decoded in this tab and never sent anywhere.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ timestamps */
export function TimestampTool() {
  const [value, setValue] = useState(() => String(Math.floor(Date.now() / 1000)))
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const parsed = useMemo(() => {
    const trimmed = value.trim()
    if (!trimmed) return null
    if (/^-?\d+$/.test(trimmed)) {
      const n = Number(trimmed)
      const ms = Math.abs(n) >= 1e12 ? n : n * 1000
      const date = new Date(ms)
      return Number.isNaN(date.getTime()) ? null : date
    }
    const date = new Date(trimmed)
    return Number.isNaN(date.getTime()) ? null : date
  }, [value])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">Right now</p>
        <p className="font-mono text-2xl font-bold text-blue-950">{Math.floor(now.getTime() / 1000)}</p>
        <p className="text-sm text-blue-900">{now.toISOString()} · {now.toString()}</p>
      </div>
      <Field label="Timestamp, date or ISO string" htmlFor="ts-in" hint="Accepts Unix seconds, Unix milliseconds, ISO 8601 or any date string your browser understands.">
        <input id="ts-in" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
      </Field>
      {parsed ? (
        <div className="space-y-2">
          <Row label="Unix (s)" value={String(Math.floor(parsed.getTime() / 1000))} />
          <Row label="Unix (ms)" value={String(parsed.getTime())} />
          <Row label="ISO 8601" value={parsed.toISOString()} />
          <Row label="UTC" value={parsed.toUTCString()} />
          <Row label="Local" value={parsed.toString()} />
          <Row label="Karachi" value={parsed.toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })} />
          <Row label="New York" value={parsed.toLocaleString('en-US', { timeZone: 'America/New_York' })} />
          <Row label="London" value={parsed.toLocaleString('en-GB', { timeZone: 'Europe/London' })} />
          <Row label="Day of year" value={String(Math.floor((parsed.getTime() - Date.UTC(parsed.getUTCFullYear(), 0, 0)) / 86400000))} />
        </div>
      ) : (
        <Alert tone="error">That value could not be read as a date or timestamp.</Alert>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ regex */
export function RegexTool() {
  const [pattern, setPattern] = useState('(\\w+)@(\\w+\\.\\w+)')
  const [flags, setFlags] = useState('gi')
  const [text, setText] = useState('Contact support@pak-tel.com or hello@example.org for help.')

  const result = useMemo(() => {
    if (!pattern) return { error: null as string | null, matches: [] as { match: string; index: number; groups: string[] }[] }
    try {
      const re = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`)
      const matches = [...text.matchAll(re)].slice(0, 200).map((m) => ({
        match: m[0],
        index: m.index ?? 0,
        groups: m.slice(1).map((g) => g ?? ''),
      }))
      return { error: null as string | null, matches }
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Invalid regular expression', matches: [] }
    }
  }, [pattern, flags, text])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr,120px]">
        <Field label="Pattern" htmlFor="re-pattern">
          <input id="re-pattern" value={pattern} onChange={(e) => setPattern(e.target.value)} className={`${inputClass} font-mono`} />
        </Field>
        <Field label="Flags" htmlFor="re-flags">
          <input id="re-flags" value={flags} onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ''))} className={`${inputClass} font-mono`} />
        </Field>
      </div>
      <div>
        <label htmlFor="re-text" className="text-sm font-medium text-slate-700">Test string</label>
        <textarea id="re-text" value={text} onChange={(e) => setText(e.target.value)} rows={6} className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
      </div>
      {result.error && <Alert tone="error">{result.error}</Alert>}
      <p className="text-sm text-slate-700"><strong>{result.matches.length}</strong> match{result.matches.length === 1 ? '' : 'es'} found</p>
      {result.matches.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <caption className="sr-only">Regular expression matches</caption>
            <thead className="bg-slate-50 text-left text-xs tracking-wide text-slate-500 uppercase">
              <tr><th className="px-3 py-2">Match</th><th className="px-3 py-2">Index</th><th className="px-3 py-2">Groups</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.matches.map((m, i) => (
                <tr key={`${m.index}-${i}`}>
                  <td className="px-3 py-2 font-mono text-xs">{m.match}</td>
                  <td className="px-3 py-2 text-slate-500">{m.index}</td>
                  <td className="px-3 py-2 font-mono text-xs text-slate-600">{m.groups.length ? m.groups.join(' | ') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-slate-500">Uses JavaScript regular expressions — the same engine your browser runs, including lookbehind in modern browsers.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ colours */
export function ColorConverterTool() {
  const [hex, setHex] = useState('#1d4ed8')

  const value = useMemo(() => {
    const clean = hex.replace('#', '').trim()
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
    if (!/^[0-9a-f]{6}$/i.test(full)) return null
    const r = parseInt(full.slice(0, 2), 16)
    const g = parseInt(full.slice(2, 4), 16)
    const b = parseInt(full.slice(4, 6), 16)
    const rn = r / 255
    const gn = g / 255
    const bn = b / 255
    const max = Math.max(rn, gn, bn)
    const min = Math.min(rn, gn, bn)
    const l = (max + min) / 2
    const d = max - min
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
    let h = 0
    if (d !== 0) {
      if (max === rn) h = ((gn - bn) / d) % 6
      else if (max === gn) h = (bn - rn) / d + 2
      else h = (rn - gn) / d + 4
      h *= 60
      if (h < 0) h += 360
    }
    return { r, g, b, h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) }
  }, [hex])

  const hexValue = value ? `#${[value.r, value.g, value.b].map((v) => v.toString(16).padStart(2, '0')).join('')}` : '#000000'
  const shades = value
    ? Array.from({ length: 10 }, (_, i) => {
        const factor = (i + 1) / 11
        const mix = (c: number) => Math.round(c + (255 - c) * factor)
        return `#${[mix(value.r), mix(value.g), mix(value.b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`
      })
    : []

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[160px,1fr]">
        <Field label="Colour" htmlFor="color-hex">
          <input id="color-hex" type="color" value={hexValue} onChange={(e) => setHex(e.target.value)} className="h-24 w-full cursor-pointer rounded-xl border border-slate-300" />
        </Field>
        <Field label="HEX value" htmlFor="color-text">
          <input id="color-text" value={hex} onChange={(e) => setHex(e.target.value)} className={`${inputClass} font-mono`} placeholder="#1d4ed8" />
        </Field>
      </div>
      {value ? (
        <>
          <div className="space-y-2">
            <Row label="HEX" value={hexValue} />
            <Row label="RGB" value={`rgb(${value.r}, ${value.g}, ${value.b})`} />
            <Row label="HSL" value={`hsl(${value.h}, ${value.s}%, ${value.l}%)`} />
            <Row label="CSS var" value={`--brand: ${hexValue};`} />
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium text-slate-700">Tints</p>
            <div className="flex overflow-hidden rounded-lg border border-slate-200">
              {shades.map((s) => (
                <div key={s} className="h-12 flex-1" style={{ background: s }} title={s} />
              ))}
            </div>
          </div>
        </>
      ) : (
        <Alert tone="error">Enter a 3 or 6 digit hex colour, for example #1d4ed8.</Alert>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ JSON → TypeScript */
export function JsonToTsTool() {
  const [input, setInput] = useState('{\n  "id": 1,\n  "name": "Pak-Tel",\n  "tags": ["tools"],\n  "active": true\n}')
  const [rootName, setRootName] = useState('Root')
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const generate = () => {
    setError(null)
    try {
      const parsed = JSON.parse(input)
      const interfaces: string[] = []
      const seen = new Set<string>()
      const build = (value: unknown, name: string): string => {
        if (Array.isArray(value)) {
          const item = value[0]
          return item === undefined ? 'unknown[]' : `${build(item, `${name}Item`)}[]`
        }
        if (value && typeof value === 'object') {
          const entries = Object.entries(value as Record<string, unknown>)
          const lines = entries.map(([key, v]) => {
            const childName = `${name}${key.charAt(0).toUpperCase() + key.slice(1)}`
            const safeKey = /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)
            return `  ${safeKey}${v === null ? '?' : ''}: ${v === null ? 'unknown' : build(v, childName)};`
          })
          const iface = `export interface ${name} {\n${lines.join('\n')}\n}`
          if (!seen.has(iface)) {
            seen.add(iface)
            interfaces.unshift(iface)
          }
          return name
        }
        return typeof value === 'number' ? 'number' : typeof value === 'boolean' ? 'boolean' : 'string'
      }
      build(parsed, rootName || 'Root')
      setOutput(interfaces.join('\n\n'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The JSON could not be parsed.')
      setOutput('')
    }
  }

  return (
    <div className="space-y-4">
      <Field label="Root interface name" htmlFor="jts-name">
        <input id="jts-name" value={rootName} onChange={(e) => setRootName(e.target.value.replace(/[^\w$]/g, '') || 'Root')} className={inputClass} />
      </Field>
      <div>
        <label htmlFor="jts-in" className="text-sm font-medium text-slate-700">JSON sample</label>
        <textarea id="jts-in" value={input} onChange={(e) => setInput(e.target.value)} rows={10} className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
      </div>
      <Button onClick={generate}>Generate TypeScript</Button>
      {error && <Alert tone="error">{error}</Alert>}
      {output && (
        <>
          <pre className="scroll-slim max-h-96 overflow-auto rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100">{output}</pre>
          <CopyRow value={output} label="Copy interfaces" />
        </>
      )}
      <p className="text-xs text-slate-500">Null values become optional <code>unknown</code> fields. Arrays use their first element as the item shape — check generated types against real data.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ text diff */
export function DiffTool() {
  const [left, setLeft] = useState('The quick brown fox\njumps over the lazy dog\nLine three')
  const [right, setRight] = useState('The quick brown fox\nleaps over the lazy dog\nLine three\nLine four')
  const diff = useMemo(() => computeDiff(left.split('\n'), right.split('\n')), [left, right])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="diff-a" className="text-sm font-medium text-slate-700">Original</label>
          <textarea id="diff-a" value={left} onChange={(e) => setLeft(e.target.value)} rows={8} className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
        </div>
        <div>
          <label htmlFor="diff-b" className="text-sm font-medium text-slate-700">Changed</label>
          <textarea id="diff-b" value={right} onChange={(e) => setRight(e.target.value)} rows={8} className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none" />
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <caption className="sr-only">Line by line differences</caption>
          <tbody>
            {diff.map((d, i) => (
              <tr key={i} className={d.type === 'add' ? 'bg-emerald-50' : d.type === 'remove' ? 'bg-rose-50' : 'bg-white'}>
                <td className="w-8 px-2 py-1 text-right font-mono text-xs text-slate-400">{d.type === 'add' ? '+' : d.type === 'remove' ? '−' : ''}</td>
                <td className={`px-2 py-1 font-mono text-xs ${d.type === 'add' ? 'text-emerald-800' : d.type === 'remove' ? 'text-rose-800' : 'text-slate-700'}`}>{d.line || ' '}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">Line-based comparison using a longest-common-subsequence algorithm — the same approach as command-line diff.</p>
    </div>
  )
}

function computeDiff(a: string[], b: string[]): { type: 'same' | 'add' | 'remove'; line: string }[] {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array.from({ length: b.length + 1 }, () => 0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const out: { type: 'same' | 'add' | 'remove'; line: string }[] = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ type: 'same', line: a[i] })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'remove', line: a[i] })
      i++
    } else {
      out.push({ type: 'add', line: b[j] })
      j++
    }
  }
  while (i < a.length) out.push({ type: 'remove', line: a[i++] })
  while (j < b.length) out.push({ type: 'add', line: b[j++] })
  return out
}

/* ------------------------------------------------------------------ cron */
export function CronTool() {
  const [expr, setExpr] = useState('*/15 9-17 * * 1-5')
  const description = useMemo(() => describeCron(expr), [expr])

  return (
    <div className="space-y-4">
      <Field label="Cron expression" htmlFor="cron-in" hint="Standard 5-field cron. Six fields (with seconds) are accepted; the seconds field is ignored in the description.">
        <input id="cron-in" value={expr} onChange={(e) => setExpr(e.target.value)} className={`${inputClass} font-mono`} />
      </Field>
      {description.error ? (
        <Alert tone="error">{description.error}</Alert>
      ) : (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">Runs</p>
          <p className="text-lg font-semibold text-blue-950">{description.text}</p>
        </div>
      )}
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <caption className="sr-only">Cron fields</caption>
          <thead className="bg-slate-50 text-left text-xs tracking-wide text-slate-500 uppercase">
            <tr><th className="px-3 py-2">Field</th><th className="px-3 py-2">Value</th><th className="px-3 py-2">Meaning</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(description.parts ?? []).map((p, i) => (
              <tr key={i}>
                <td className="px-3 py-2 text-slate-500">{CRON_UNITS[i]?.label}</td>
                <td className="px-3 py-2 font-mono text-xs">{p.raw}</td>
                <td className="px-3 py-2 text-slate-700">{p.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">Descriptions follow standard cron rules. Cloud schedulers (AWS, GitHub Actions, Vercel) add their own extras — check their documentation before deploying.</p>
    </div>
  )
}

