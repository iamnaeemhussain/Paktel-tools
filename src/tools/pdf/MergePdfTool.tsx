import { useState } from 'react'
import { ArrowDown, ArrowUp, Combine, Download, Loader2, Trash2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes, uid } from '../../lib/utils'
import { loadPdfLib } from './pdfLib'

type Item = { id: string; file: File; pages: number; error?: string }

export function MergePdfTool() {
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState<{ blob: Blob; pages: number } | null>(null)

  const add = async (files: File[]) => {
    setError(null)
    setOutput(null)
    const next: Item[] = []
    for (const file of files) {
      try {
        const doc = await loadPdfLib(await file.arrayBuffer())
        next.push({ id: uid(), file, pages: doc.getPageCount() })
      } catch (err) {
        next.push({ id: uid(), file, pages: 0, error: errorMessage(err) })
      }
    }
    setItems((prev) => [...prev, ...next])
  }

  const move = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev]
      const t = index + dir
      if (t < 0 || t >= next.length) return prev
      ;[next[index], next[t]] = [next[t], next[index]]
      return next
    })
    setOutput(null)
  }

  const merge = async () => {
    const usable = items.filter((i) => !i.error && i.pages > 0)
    if (usable.length < 2) {
      setError('Add at least two valid PDF files to merge.')
      return
    }
    setBusy(true)
    setError(null)
    setOutput(null)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const merged = await PDFDocument.create()
      for (const item of usable) {
        const src = await loadPdfLib(await item.file.arrayBuffer())
        const pages = await merged.copyPages(src, src.getPageIndices())
        pages.forEach((p) => merged.addPage(p))
      }
      merged.setTitle('Merged with Pak-Tel Digital Tools')
      merged.setProducer('Pak-Tel Digital Tools (pak-tel.com)')
      const bytes = await merged.save()
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' })
      setOutput({ blob, pages: merged.getPageCount() })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const totalPages = items.filter((i) => !i.error).reduce((sum, i) => sum + i.pages, 0)

  return (
    <div className="space-y-5">
      <FileDropzone accept=".pdf,application/pdf" multiple onFiles={add} title="Select PDF files" hint="Two or more PDFs. Order can be changed below." />

      {items.length > 0 && (
        <>
          <ol className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {items.map((item, index) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{item.file.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.error ? <span className="text-rose-700">{item.error}</span> : `${item.pages} page${item.pages === 1 ? '' : 's'} · ${formatBytes(item.file.size)}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${item.file.name} up`} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30">
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label={`Move ${item.file.name} down`} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30">
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button onClick={() => { setItems((prev) => prev.filter((i) => i.id !== item.id)); setOutput(null) }} aria-label={`Remove ${item.file.name}`} className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ol>

          <p className="text-sm text-slate-600">
            {items.length} file{items.length === 1 ? '' : 's'} · {totalPages} page{totalPages === 1 ? '' : 's'} in total
          </p>

          <div className="flex flex-wrap gap-2">
            <Button onClick={merge} disabled={busy || items.filter((i) => !i.error).length < 2}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Combine className="h-4 w-4" aria-hidden="true" />}
              {busy ? 'Merging…' : 'Merge PDFs'}
            </Button>
            {output && (
              <Button variant="secondary" onClick={() => downloadBlob(output.blob, 'pak-tel-merged.pdf')}>
                <Download className="h-4 w-4" aria-hidden="true" /> Download merged PDF ({formatBytes(output.blob.size)})
              </Button>
            )}
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          {output && (
            <Alert tone="success">
              Merged into one PDF with {output.pages} pages. Files were combined locally — nothing was uploaded.
            </Alert>
          )}
        </>
      )}

      {!items.length && (
        <p className="text-sm text-slate-500">
          Bookmarks and links between documents are not carried over, but every page keeps its exact content and
          dimensions.
        </p>
      )}
    </div>
  )
}
