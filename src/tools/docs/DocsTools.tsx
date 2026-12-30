import { useMemo, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { parseCsv } from '../../lib/csv'

/* ------------------------------------------------------------------ text to PDF */
export function TextToPdfTool() {
  const [text, setText] = useState('Pak-Tel Digital Tools\n\nPaste or type any text here and turn it into a clean, printable PDF.\n\n• No uploads\n• No sign-up\n• Works offline once loaded')
  const [size, setSize] = useState<'a4' | 'letter'>('a4')
  const [fontSize, setFontSize] = useState(11)
  const [margin, setMargin] = useState(56)
  const [pageNumbers, setPageNumbers] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Blob | null>(null)

  const build = async () => {
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
      const doc = await PDFDocument.create()
      doc.setTitle('Pak-Tel text document')
      doc.setProducer('Pak-Tel Digital Tools')
      doc.setCreator('Pak-Tel Digital Tools')
      const font = await doc.embedFont(StandardFonts.Helvetica)
      const pageWidth = size === 'a4' ? 595.28 : 612
      const pageHeight = size === 'a4' ? 841.89 : 792
      const usable = pageWidth - margin * 2
      const lineHeight = fontSize * 1.5

      const paragraphs = text.replace(/\r\n/g, '\n').split('\n')
      const lines: string[] = []
      for (const paragraph of paragraphs) {
        if (!paragraph.trim()) {
          lines.push('')
          continue
        }
        let current = ''
        for (const word of paragraph.split(/\s+/)) {
          const candidate = current ? `${current} ${word}` : word
          if (font.widthOfTextAtSize(candidate, fontSize) > usable && current) {
            lines.push(current)
            current = word
          } else {
            current = candidate
          }
        }
        if (current) lines.push(current)
      }

      let page = doc.addPage([pageWidth, pageHeight])
      let y = pageHeight - margin
      for (const line of lines) {
        if (y < margin + lineHeight) {
          page = doc.addPage([pageWidth, pageHeight])
          y = pageHeight - margin
        }
        if (line) {
          page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0.1, 0.12, 0.16) })
        }
        y -= lineHeight
      }

      if (pageNumbers) {
        const pages = doc.getPages()
        pages.forEach((p, i) => {
          const label = `${i + 1} / ${pages.length}`
          p.drawText(label, {
            x: (pageWidth - font.widthOfTextAtSize(label, 9)) / 2,
            y: margin / 2,
            size: 9,
            font,
            color: rgb(0.45, 0.5, 0.55),
          })
        })
      }

      const bytes = await doc.save()
      setResult(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
    } catch (err) {
      const message = errorMessage(err)
      setError(/WinAnsi|cannot encode/i.test(message) ? 'The standard PDF font supports Latin characters only. Remove Urdu, Arabic, emoji or other non-Latin characters and try again.' : message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="ttp-text" className="text-sm font-medium text-slate-700">Document text</label>
        <textarea id="ttp-text" value={text} onChange={(e) => setText(e.target.value)} rows={12} className="scroll-slim mt-1.5 w-full rounded-xl border border-sand-300 p-3 font-mono text-sm focus:border-gold-500 focus:ring-2 focus:ring-gold-100 focus:outline-none" />
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Page size" htmlFor="ttp-size">
          <select id="ttp-size" value={size} onChange={(e) => setSize(e.target.value as 'a4' | 'letter')} className={inputClass}>
            <option value="a4">A4</option>
            <option value="letter">US Letter</option>
          </select>
        </Field>
        <Field label={`Font size — ${fontSize} pt`} htmlFor="ttp-font">
          <input id="ttp-font" type="range" min={8} max={20} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label={`Margin — ${margin} pt`} htmlFor="ttp-margin">
          <input id="ttp-margin" type="range" min={24} max={96} step={4} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <label className="flex items-end gap-2 pb-2 text-sm text-slate-700">
          <input type="checkbox" checked={pageNumbers} onChange={(e) => setPageNumbers(e.target.checked)} className="h-4 w-4" /> Page numbers
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={build} disabled={busy || !text.trim()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? 'Building PDF…' : 'Create PDF'}
        </Button>
        {result && (
          <Button variant="secondary" onClick={() => downloadBlob(result, 'pak-tel-text.pdf')}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download ({formatBytes(result.size)})
          </Button>
        )}
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <p className="text-xs text-slate-500">Text is typeset locally with pdf-lib using the built-in Helvetica font. Lines wrap to the page width and flow onto extra pages automatically.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ CSV viewer */
export function CsvViewerTool() {
  const [input, setInput] = useState('name,city,orders,spend\nAyesha,Lahore,12,5400\nBilal,Karachi,7,3100\nSana,Islamabad,21,9800')
  const [delimiter, setDelimiter] = useState(',')
  const [query, setQuery] = useState('')
  const [sortCol, setSortCol] = useState<number | null>(null)
  const [asc, setAsc] = useState(true)

  const rows = useMemo(() => {
    if (!input.trim()) return []
    try {
      return parseCsv(input, delimiter)
    } catch {
      return []
    }
  }, [input, delimiter])

  const [header, ...body] = rows

  const filtered = useMemo(() => {
    let data = body
    if (query.trim()) {
      const q = query.toLowerCase()
      data = data.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)))
    }
    if (sortCol !== null) {
      data = [...data].sort((a, b) => {
        const av = a[sortCol] ?? ''
        const bv = b[sortCol] ?? ''
        const an = Number(av)
        const bn = Number(bv)
        const numeric = av !== '' && bv !== '' && !Number.isNaN(an) && !Number.isNaN(bn)
        const cmp = numeric ? an - bn : av.localeCompare(bv)
        return asc ? cmp : -cmp
      })
    }
    return data
  }, [body, query, sortCol, asc])

  const asJson = useMemo(() => {
    if (!header) return ''
    return JSON.stringify(filtered.map((row) => Object.fromEntries(header.map((h, i) => [h.trim() || `column_${i + 1}`, row[i] ?? '']))), null, 2)
  }, [header, filtered])

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="csvv-in" className="text-sm font-medium text-slate-700">CSV data</label>
        <textarea id="csvv-in" value={input} onChange={(e) => setInput(e.target.value)} rows={8} className="scroll-slim mt-1.5 w-full rounded-xl border border-sand-300 p-3 font-mono text-xs focus:border-gold-500 focus:ring-2 focus:ring-gold-100 focus:outline-none" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Delimiter" htmlFor="csvv-delim">
          <select id="csvv-delim" value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className={inputClass}>
            <option value=",">Comma</option>
            <option value=";">Semicolon</option>
            <option value={'\t'}>Tab</option>
            <option value="|">Pipe</option>
          </select>
        </Field>
        <Field label="Search rows" htmlFor="csvv-query">
          <input id="csvv-query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter any column…" className={inputClass} />
        </Field>
        <Field label="Rows" htmlFor="csvv-count">
          <p id="csvv-count" className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm text-slate-700">
            {filtered.length} of {body.length} rows · {header?.length ?? 0} columns
          </p>
        </Field>
      </div>

      {header ? (
        <div className="scroll-slim max-h-[520px] overflow-auto rounded-xl border border-sand-200">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">CSV data preview</caption>
            <thead className="sticky top-0 bg-sand-100">
              <tr>
                <th scope="col" className="px-2 py-2 text-left text-xs text-slate-400">#</th>
                {header.map((h, i) => (
                  <th key={i} scope="col" className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-slate-700">
                    <button
                      onClick={() => {
                        setSortCol(i)
                        setAsc(sortCol === i ? !asc : true)
                      }}
                      className="inline-flex items-center gap-1 hover:text-ink-800"
                    >
                      {h.trim() || `column ${i + 1}`}
                      {sortCol === i ? (asc ? '↑' : '↓') : <span className="text-slate-300">↕</span>}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 bg-white">
              {filtered.map((row, r) => (
                <tr key={r} className="hover:bg-sand-50">
                  <td className="px-2 py-1.5 text-xs text-slate-400">{r + 1}</td>
                  {header.map((_, c) => (
                    <td key={c} className="max-w-[320px] truncate px-3 py-1.5 text-slate-800" title={row[c] ?? ''}>{row[c] ?? ''}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Alert tone="info">Paste CSV data to see it as a sortable, searchable table.</Alert>
      )}

      {header && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => downloadBlob(new Blob([asJson], { type: 'application/json' }), 'pak-tel-csv.json')}>Download as JSON</Button>
          <Button variant="ghost" onClick={() => downloadBlob(new Blob([filtered.map((r) => r.join(delimiter)).join('\n')], { type: 'text/csv' }), 'pak-tel-filtered.csv')}>Download filtered CSV</Button>
        </div>
      )}
      <p className="text-xs text-slate-500">Quoted fields, embedded delimiters and line breaks inside quotes are handled. Nothing is uploaded — the table is built in this tab.</p>
    </div>
  )
}
