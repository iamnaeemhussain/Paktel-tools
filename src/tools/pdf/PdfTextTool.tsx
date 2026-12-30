import { useState } from 'react'
import { Copy, Check, Download, Loader2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { closePdfjs, openPdfjs } from './pdfLib'

type Format = 'txt' | 'md' | 'html'

export function PdfTextTool({ format }: { format: Format }) {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('')
  const [pagesText, setPagesText] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [progress, setProgress] = useState('')

  const run = async (files: File[]) => {
    setBusy(true)
    setError(null)
    setText('')
    setPagesText([])
    setFile(files[0])
    try {
      const doc = await openPdfjs(files[0])
      const pages: string[] = []
      for (let i = 1; i <= doc.numPages; i++) {
        setProgress(`Reading page ${i} of ${doc.numPages}…`)
        const page = await doc.getPage(i)
        const content = await page.getTextContent()
        const lines = content.items
          .map((item) => ('str' in item ? { str: item.str as string, y: Math.round(((item.transform?.[5] ?? 0) as number) / 2) * 2 } : null))
          .filter((v): v is { str: string; y: number } => Boolean(v))
        let current = ''
        let lastY: number | null = null
        for (const line of lines) {
          if (lastY !== null && line.y !== lastY) current += '\n'
          current += line.str
          lastY = line.y
        }
        pages.push(current.replace(/\n{3,}/g, '\n\n').trim())
      }
      setPagesText(pages)
      setText(pages.map((p, i) => (format === 'txt' ? p : format === 'md' ? `## Page ${i + 1}\n\n${p}` : p)).join(format === 'txt' ? '\n\n---\n\n' : '\n\n'))
      await closePdfjs()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  const html = () =>
    `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>${file?.name ?? 'PDF text'}</title></head><body>\n${pagesText
      .map((p, i) => `<h2>Page ${i + 1}</h2>\n<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n{2,}/g, '</p>\n<p>').replace(/\n/g, '<br>')}</p>`)
      .join('\n')}\n</body></html>`

  const output = format === 'html' ? html() : text
  const ext = format === 'html' ? 'html' : format
  const mime = format === 'html' ? 'text/html' : format === 'md' ? 'text/markdown' : 'text/plain'
  const perPage = pagesText.reduce((acc, p) => acc + p.split(/\s+/).filter(Boolean).length, 0)

  return (
    <div className="space-y-4">
      {!file ? (
        <FileDropzone accept=".pdf,application/pdf" onFiles={run} title="Select a PDF" hint="Text is extracted on your device with pdf.js. Scanned pages need OCR instead." />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{file.name}</p>
              <p className="text-xs text-slate-500">
                {formatBytes(file.size)} · {pagesText.length} page{pagesText.length === 1 ? '' : 's'} · {perPage.toLocaleString()} words
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setFile(null); setText(''); setPagesText([]) }}>Change file</Button>
          </div>
          {busy && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
              <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden="true" />
              {progress || 'Extracting text…'}
            </div>
          )}
          {error && <Alert tone="error">{error}</Alert>}
          {text && (
            <>
              <label htmlFor="pdf-text" className="text-sm font-medium text-slate-700">Extracted {format === 'html' ? 'HTML' : format === 'md' ? 'Markdown' : 'text'}</label>
              <textarea id="pdf-text" readOnly value={output} rows={14} className="scroll-slim w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs" />
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={async () => {
                    await navigator.clipboard.writeText(output)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1500)
                  }}
                >
                  {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button variant="secondary" onClick={() => downloadBlob(new Blob([output], { type: mime }), `pak-tel-pdf-text.${ext}`)}>
                  <Download className="h-4 w-4" aria-hidden="true" /> Download .{ext}
                </Button>
              </div>
            </>
          )}
          {!busy && text === '' && !error && <Alert tone="info">No selectable text was found. This is usually a scanned PDF — use an OCR tool to read it.</Alert>}
        </>
      )}
    </div>
  )
}
