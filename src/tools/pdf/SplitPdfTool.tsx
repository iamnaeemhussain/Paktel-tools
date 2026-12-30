import { useState } from 'react'
import { Download, FileArchive, Loader2, Scissors, Trash2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { loadPdfLib, parseRange } from './pdfLib'

type Source = { file: File; pages: number }

export function SplitPdfTool() {
  const [source, setSource] = useState<Source | null>(null)
  const [mode, setMode] = useState<'range' | 'each'>('range')
  const [range, setRange] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState<{ blob: Blob; name: string; pages: number } | null>(null)

  const onFiles = async (files: File[]) => {
    setError(null)
    setOutput(null)
    try {
      const doc = await loadPdfLib(await files[0].arrayBuffer())
      const pages = doc.getPageCount()
      setSource({ file: files[0], pages })
      setRange(pages > 1 ? `1-${Math.ceil(pages / 2)}` : '1')
    } catch (err) {
      setError(errorMessage(err))
      setSource(null)
    }
  }

  const split = async () => {
    if (!source) return
    setBusy(true)
    setError(null)
    setOutput(null)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const bytes = await source.file.arrayBuffer()

      if (mode === 'range') {
        const pages = parseRange(range, source.pages)
        if (!pages.length) throw new Error('Enter the pages you want to extract, for example 1-3 or 2,5,7.')
        const src = await loadPdfLib(bytes)
        const out = await PDFDocument.create()
        const copied = await out.copyPages(src, pages.map((p) => p - 1))
        copied.forEach((p) => out.addPage(p))
        const data = await out.save()
        setOutput({
          blob: new Blob([data as BlobPart], { type: 'application/pdf' }),
          name: `${source.file.name.replace(/\.pdf$/i, '')}-pages-${range.replace(/\s+/g, '')}.pdf`,
          pages: pages.length,
        })
      } else {
        const JSZip = (await import('jszip')).default
        const zip = new JSZip()
        for (let i = 1; i <= source.pages; i++) {
          const src = await loadPdfLib(bytes)
          const out = await PDFDocument.create()
          const [page] = await out.copyPages(src, [i - 1])
          out.addPage(page)
          const data = await out.save()
          zip.file(`page-${String(i).padStart(2, '0')}.pdf`, new Blob([data as BlobPart], { type: 'application/pdf' }))
        }
        const blob = await zip.generateAsync({ type: 'blob' })
        setOutput({
          blob,
          name: `${source.file.name.replace(/\.pdf$/i, '')}-split.zip`,
          pages: source.pages,
        })
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      {!source ? (
        <FileDropzone accept=".pdf,application/pdf" onFiles={onFiles} title="Select a PDF to split" hint="One document at a time." />
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{source.file.name}</p>
              <p className="text-xs text-slate-500">
                {source.pages} page{source.pages === 1 ? '' : 's'} · {formatBytes(source.file.size)}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setSource(null); setOutput(null) }}>
              Change file
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Split mode" htmlFor="split-mode">
              <select
                id="split-mode"
                value={mode}
                onChange={(e) => { setMode(e.target.value as typeof mode); setOutput(null) }}
                className={inputClass}
              >
                <option value="range">Extract a page range</option>
                <option value="each">One PDF per page (ZIP)</option>
              </select>
            </Field>
            {mode === 'range' && (
              <Field label="Pages to extract" htmlFor="split-range" hint={`Use 1-${source.pages}, or a list like 2,5,7.`}>
                <input
                  id="split-range"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  placeholder="1-3"
                  className={inputClass}
                  inputMode="numeric"
                />
              </Field>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={split} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Scissors className="h-4 w-4" aria-hidden="true" />}
              {busy ? 'Splitting…' : mode === 'range' ? 'Extract pages' : 'Split into single pages'}
            </Button>
            {output && (
              <Button variant="secondary" onClick={() => downloadBlob(output.blob, output.name)}>
                {output.name.endsWith('.zip') ? <FileArchive className="h-4 w-4" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
                Download {output.name.endsWith('.zip') ? 'ZIP' : 'PDF'} ({formatBytes(output.blob.size)})
              </Button>
            )}
            <Button variant="ghost" onClick={() => { setSource(null); setOutput(null) }}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Start over
            </Button>
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          {output && <Alert tone="success">{output.pages} page{output.pages === 1 ? '' : 's'} ready. The split happened on your device.</Alert>}
        </>
      )}
    </div>
  )
}
