import { useMemo, useState } from 'react'
import { Copy, Check, Download, RotateCcw } from 'lucide-react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob } from '../../lib/utils'

type Op = {
  label: string
  hint: string
  placeholder?: string
  run: (input: string, opts: Record<string, string>) => string
  fields?: { key: string; label: string; placeholder?: string }[]
  showStats?: boolean
}

const words = (s: string) => s.split(/\s+/).filter(Boolean)

const titleCase = (s: string) =>
  s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase())

const toCamel = (s: string) =>
  words(s.replace(/[-_]+/g, ' ')).map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join('')

const toPascal = (s: string) =>
  words(s.replace(/[-_]+/g, ' ')).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('')

const deaccent = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const OPS: Record<string, Op> = {
  'uppercase': { label: 'Uppercase', hint: 'Converts every letter to capitals.', run: (s) => s.toUpperCase() },
  'lowercase': { label: 'Lowercase', hint: 'Converts every letter to small letters.', run: (s) => s.toLowerCase() },
  'title-case': { label: 'Title Case', hint: 'Capitalises the first letter of every word.', run: titleCase },
  'sentence-case': {
    label: 'Sentence case',
    hint: 'Capitalises the first letter of each sentence.',
    run: (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (m) => m.toUpperCase()),
  },
  'camel-case': { label: 'camelCase', hint: 'Joins words into a camelCase identifier.', run: toCamel },
  'pascal-case': { label: 'PascalCase', hint: 'Joins words into a PascalCase identifier.', run: toPascal },
  'snake-case': { label: 'snake_case', hint: 'Lowercase words joined with underscores.', run: (s) => words(s).map((w) => w.toLowerCase()).join('_') },
  'kebab-case': { label: 'kebab-case', hint: 'Lowercase words joined with hyphens.', run: (s) => words(s).map((w) => w.toLowerCase()).join('-') },
  'toggle-case': {
    label: 'Toggle case',
    hint: 'Swaps uppercase and lowercase letters.',
    run: (s) => s.replace(/[a-zA-Z]/g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())),
  },
  'remove-accents': { label: 'Remove accents', hint: 'Replaces é, ü, ñ and similar letters with plain ASCII.', run: deaccent },
  'remove-line-breaks': { label: 'Remove line breaks', hint: 'Turns every newline into a space.', run: (s) => s.replace(/\r?\n+/g, ' ').replace(/ {2,}/g, ' ') },
  'remove-extra-spaces': { label: 'Remove extra spaces', hint: 'Collapses runs of spaces and tabs into one space.', run: (s) => s.replace(/[ \t]{2,}/g, ' ').replace(/^ +| +$/gm, '') },
  'remove-all-spaces': { label: 'Remove all spaces', hint: 'Deletes every space, tab and newline.', run: (s) => s.replace(/\s+/g, '') },
  'trim-lines': { label: 'Trim each line', hint: 'Removes leading and trailing spaces on every line.', run: (s) => s.split('\n').map((l) => l.trim()).join('\n') },
  'remove-empty-lines': { label: 'Remove empty lines', hint: 'Deletes blank lines.', run: (s) => s.split('\n').filter((l) => l.trim()).join('\n') },
  'remove-duplicate-lines': {
    label: 'Remove duplicate lines',
    hint: 'Keeps the first occurrence of each line.',
    run: (s) => [...new Set(s.split('\n'))].join('\n'),
  },
  'sort-lines': { label: 'Sort lines A–Z', hint: 'Alphabetical, case-insensitive.', run: (s) => s.split('\n').sort((a, b) => a.localeCompare(b)).join('\n') },
  'sort-lines-desc': { label: 'Sort lines Z–A', hint: 'Reverse alphabetical order.', run: (s) => s.split('\n').sort((a, b) => b.localeCompare(a)).join('\n') },
  'sort-lines-length': { label: 'Sort lines by length', hint: 'Shortest line first.', run: (s) => s.split('\n').sort((a, b) => a.length - b.length).join('\n') },
  'reverse-text': { label: 'Reverse text', hint: 'Reverses the entire string, character by character.', run: (s) => [...s].reverse().join('') },
  'reverse-lines': { label: 'Reverse line order', hint: 'Keeps each line readable, flips their order.', run: (s) => s.split('\n').reverse().join('\n') },
  'number-lines': {
    label: 'Number lines',
    hint: 'Adds sequential numbers in front of every line.',
    run: (s) => s.split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n'),
  },
  'shuffle-lines': {
    label: 'Shuffle lines',
    hint: 'Randomises line order using your browser’s random number generator.',
    run: (s) => {
      const arr = s.split('\n')
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
      }
      return arr.join('\n')
    },
  },
  'slug': {
    label: 'URL slug',
    hint: 'Creates a clean, hyphenated URL slug.',
    run: (s) => deaccent(s).toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-'),
  },
  'strip-html': {
    label: 'Strip HTML tags',
    hint: 'Removes tags and leaves readable text.',
    run: (s) => s.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim(),
  },
  'remove-punctuation': {
    label: 'Remove punctuation',
    hint: 'Keeps letters, digits and whitespace.',
    run: (s) => s.replace(/[^\p{L}\p{N}\s]/gu, ''),
  },
  'extract-emails': {
    label: 'Extract email addresses',
    hint: 'Pulls out unique email addresses.',
    run: (s) => [...new Set(s.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? [])].join('\n'),
    placeholder: 'Paste text containing email addresses',
  },
  'extract-urls': {
    label: 'Extract URLs',
    hint: 'Finds http and https links and removes duplicates.',
    run: (s) => [...new Set(s.match(/https?:\/\/[^\s<>"')]+/g) ?? [])].join('\n'),
    placeholder: 'Paste text containing links',
  },
  'extract-numbers': {
    label: 'Extract numbers',
    hint: 'Keeps only numeric values, one per line.',
    run: (s) => (s.match(/-?\d+(?:[.,]\d+)?/g) ?? []).join('\n'),
  },
  'find-replace': {
    label: 'Find and replace',
    hint: 'Replaces text literally, not as a regular expression.',
    fields: [
      { key: 'find', label: 'Find', placeholder: 'text to find' },
      { key: 'replace', label: 'Replace with', placeholder: 'replacement' },
    ],
    run: (s, opts) => {
      const find = opts.find ?? ''
      if (!find) return s
      return s.split(find).join(opts.replace ?? '')
    },
  },
  'word-frequency': {
    label: 'Word frequency',
    hint: 'Counts how often each word appears, most frequent first.',
    showStats: true,
    run: (s) => {
      const counts = new Map<string, number>()
      for (const w of words(s.toLowerCase().replace(/[^\p{L}\p{N}'\s]/gu, ' '))) {
        counts.set(w, (counts.get(w) ?? 0) + 1)
      }
      return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 500).map(([w, n]) => `${w}\t${n}`).join('\n')
    },
  },
  'lorem-ipsum': {
    label: 'Lorem ipsum',
    hint: 'Generates placeholder paragraphs. Output length is set by the “words” field.',
    fields: [{ key: 'words', label: 'Approximate word count', placeholder: '120' }],
    run: (_s, opts) => {
      const bank = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ')
      const target = Math.min(5000, Math.max(10, Number(opts.words) || 120))
      const out: string[] = []
      let sentence: string[] = []
      for (let i = 0; i < target; i++) {
        sentence.push(bank[Math.floor(Math.random() * bank.length)])
        if (sentence.length >= 6 + Math.floor(Math.random() * 8) || i === target - 1) {
          const text = sentence.join(' ')
          out.push(text[0].toUpperCase() + text.slice(1) + '.')
          sentence = []
        }
      }
      const paragraphs: string[] = []
      for (let i = 0; i < out.length; i += 5) paragraphs.push(out.slice(i, i + 5).join(' '))
      return paragraphs.join('\n\n')
    },
  },
}

export function TextOpsTool({ mode }: { mode: keyof typeof OPS }) {
  const op = OPS[mode]
  const [input, setInput] = useState('')
  const [opts, setOpts] = useState<Record<string, string>>({ words: '120' })
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const output = useMemo(() => {
    try {
      setError(null)
      return input ? op.run(input, opts) : ''
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That input could not be processed.')
      return ''
    }
  }, [input, opts, op])

  const stats = useMemo(() => {
    const chars = output.length
    const wordCount = words(output).length
    const lines = output ? output.split('\n').length : 0
    return { chars, wordCount, lines }
  }, [output])

  return (
    <div className="space-y-4">
      {op.fields && (
        <div className="grid gap-4 sm:grid-cols-2">
          {op.fields.map((f) => (
            <Field key={f.key} label={f.label} htmlFor={`txt-${f.key}`}>
              <input
                id={`txt-${f.key}`}
                value={opts[f.key] ?? ''}
                onChange={(e) => setOpts({ ...opts, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className={inputClass}
              />
            </Field>
          ))}
        </div>
      )}

      <div>
        <label htmlFor="txt-input" className="text-sm font-medium text-slate-700">Your text</label>
        <textarea
          id="txt-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={9}
          placeholder={op.placeholder ?? 'Paste or type your text here…'}
          className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => { setInput(''); setCopied(false) }} disabled={!input}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear
        </Button>
        <Button
          onClick={async () => {
            await navigator.clipboard.writeText(output)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
          disabled={!output}
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} {copied ? 'Copied' : 'Copy result'}
        </Button>
        <Button variant="secondary" onClick={() => downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), `pak-tel-${mode}.txt`)} disabled={!output}>
          <Download className="h-4 w-4" aria-hidden="true" /> Download .txt
        </Button>
      </div>

      {op.showStats && output && (
        <p className="text-xs text-slate-500">{stats.chars.toLocaleString()} characters · {stats.wordCount.toLocaleString()} words · {stats.lines.toLocaleString()} lines</p>
      )}

      {error && <Alert tone="error">{error}</Alert>}

      <div>
        <label htmlFor="txt-output" className="text-sm font-medium text-slate-700">Result — {op.label}</label>
        <textarea
          id="txt-output"
          readOnly
          value={output}
          rows={9}
          placeholder={input ? 'Nothing to show for this input.' : 'Your result appears here as you type.'}
          className="scroll-slim mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-sm text-slate-800"
        />
      </div>
      <p className="text-xs text-slate-500">{op.hint} Processing happens locally in this tab; the text is never sent to a server.</p>
    </div>
  )
}
