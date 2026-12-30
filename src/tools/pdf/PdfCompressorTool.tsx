import { useEffect, useRef, useState } from 'react'
import { Download, FileArchive, Loader2, Trash2, TrendingDown, Info } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes, uid } from '../../lib/utils'
import { loadPdfLib, renderPdfToJpegs } from './pdfLib'

type Level = 'lossless' | 'light' | 'balanced' | 'strong' | 'smallest'

const LEVELS: Record<Exclude<Level, 'lossless'>, { dpi: number; quality: number; label: string; hint: string }> = {
  light: { dpi: 200, quality: 0.85, label: 'Light', hint: 'Keeps detail for printing' },
  balanced: { dpi: 150, quality: 0.8, label: 'Balanced', hint: 'Sharp on screen, fine in print' },
  strong: { dpi: 110, quality: 0.7, label: 'Strong', hint: 'Email attachments' },
  smallest: { dpi: 72, quality: 0.6, label: 'Smallest', hint: 'Reading on a phone' },
}

type Item = {
  id: string
  file: File
  status: 'ready' | 'working' | 'done' | 'error'
  progress?: string
  output?: Blob
  outputBytes?: number
  error?: string
  method?: string
}

export function PdfCompressorTool() {
  const [items, setItems] = useState<Item[]>([])
  const [level, setLevel] = useState<Level>('balanced')
  const [busy, setBusy] = useState(false)
  const [zipBusy, setZipBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const add = (files: File[]) => setItems((prev) => [...prev, ...files.map((file) => ({ id: uid(), file, status: 'ready' as const }))])

  const compress = async () => {
    setBusy(true)
    setError(null)
    for (const item of items) {
      if (item.output) continue
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'working', progress: 'Reading…' } : i)))
      try {
        const bytes = await item.file.arrayBuffer()

        if (level === 'lossless') {
          const doc = await loadPdfLib(bytes)
          const out = await doc.save({ useObjectStreams: true, addDefaultPage: false })
          const blob = new Blob([out as BlobPart], { type: 'application/pdf' })
          setItems((prev) =>
            prev.map((i) =>
              i.id === item.id
                ? { ...i, status: 'done', output: blob, outputBytes: blob.size, method: 'Structure optimisation' }
                : i,
            ),
          )
          continue
        }

        const cfg = LEVELS[level]
        const { pages } = await renderPdfToJpegs(item.file, cfg.dpi, cfg.quality, (done, total) =>
          setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, progress: `Page ${done} of ${total}` } : i))),
        )
        const { PDFDocument } = await import('pdf-lib')
        const outDoc = await PDFDocument.create()
        for (const page of pages) {
          const img = await outDoc.embedJpg(await page.blob.arrayBuffer())
          const w = (page.width / cfg.dpi) * 72
          const h = (page.height / cfg.dpi) * 72
          const pdfPage = outDoc.addPage([w, h])
          pdfPage.drawImage(img, { x: 0, y: 0, width: w, height: h })
        }
        const out = await outDoc.save({ useObjectStreams: true })
        const blob = new Blob([out as BlobPart], { type: 'application/pdf' })
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? {
                  ...i,
                  status: 'done',
                  output: blob,
                  outputBytes: blob.size,
                  method: `Pages re-encoded at ${cfg.dpi} DPI`,
                }
              : i,
          ),
        )
      } catch (err) {
        setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'error', error: errorMessage(err) } : i)))
      }
    }
    setBusy(false)
  }

  const downloadZip = async () => {
    const done = items.filter((i) => i.output)
    if (!done.length) return
    setZipBusy(true)
    try {
      const JSZip = (await import('jszip')).default
      const zip = new JSZip()
      const used = new Set<string>()
      for (const item of done) {
        let name = `compressed-${item.file.name}`
        let n = 1
        while (used.has(name)) name = `compressed-${n++}-${item.file.name}`
        used.add(name)
        zip.file(name, item.output!)
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'pak-tel-compressed-pdfs.zip')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setZipBusy(false)
    }
  }

  const doneCount = items.filter((i) => i.output).length
  const noSaving = items.some((i) => i.output && i.output.size >= i.file.size)

  return (
    <div className="space-y-5">
      <FileDropzone accept=".pdf,application/pdf" multiple onFiles={add} title="Select PDF files" hint="Several PDFs can be compressed in one pass." />

      {items.length > 0 && (
        <>
          <fieldset>
            <legend className="text-sm font-medium text-slate-700">Compression level</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {(
                [
                  { id: 'lossless', label: 'Lossless', hint: 'Text stays selectable' },
                  ...Object.entries(LEVELS).map(([id, v]) => ({ id, label: v.label, hint: v.hint })),
                ] as { id: Level; label: string; hint: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setLevel(opt.id)}
                  aria-pressed={level === opt.id}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    level === opt.id
                      ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-200'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="block text-sm font-semibold text-slate-900">{opt.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-slate-500">{opt.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {level !== 'lossless' && (
            <Alert tone="info">
              This level rebuilds each page as a high-resolution image. Layout, colours and stamps stay exactly as they
              look, but text becomes part of the picture and can no longer be selected or searched. Choose{' '}
              <strong>Lossless</strong> if you need searchable text.
            </Alert>
          )}

          <div className="flex flex-wrap gap-2">
            <Button onClick={compress} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <TrendingDown className="h-4 w-4" aria-hidden="true" />}
              {busy ? 'Compressing…' : `Compress ${items.length} PDF${items.length === 1 ? '' : 's'}`}
            </Button>
            <Button variant="secondary" onClick={downloadZip} disabled={!doneCount || zipBusy}>
              <FileArchive className="h-4 w-4" aria-hidden="true" /> {zipBusy ? 'Building ZIP…' : 'Download all'}
            </Button>
            <Button variant="ghost" onClick={() => setItems([])} disabled={busy}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
            </Button>
          </div>

          {error && <Alert tone="error">{error}</Alert>}

          <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {items.map((item) => {
              const saved = item.output ? item.file.size - item.output.size : 0
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{item.file.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatBytes(item.file.size)}
                      {item.output && (
                        <>
                          {' → '}
                          <span className={saved > 0 ? 'font-medium text-emerald-700' : 'font-medium text-amber-700'}>
                            {formatBytes(item.output.size)}
                          </span>
                          {saved > 0 ? ` · ${Math.round((saved / item.file.size) * 100)}% smaller` : ' · no meaningful saving'}
                        </>
                      )}
                      {item.method && <span className="text-slate-400"> · {item.method}</span>}
                      {item.progress && <span className="text-blue-700"> · {item.progress}</span>}
                    </p>
                    {item.error && <p className="mt-1 text-xs text-rose-700">{item.error}</p>}
                  </div>
                  {item.status === 'working' && <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-hidden="true" />}
                  {item.output && (
                    <Button
                      size="sm"
                      onClick={() => downloadBlob(item.output!, item.file.name.replace(/\.pdf$/i, '') + '-compressed.pdf')}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>

          {noSaving && (
            <Alert tone="warn">
              One or more files could not be reduced. PDFs that are already optimised — especially text-only documents —
              have nothing left to compress. Keeping the original is the better choice.
            </Alert>
          )}
        </>
      )}

      {!items.length && (
        <p className="flex items-start gap-2 text-sm text-slate-500">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Scanned documents usually shrink by 50–80%. Text-only PDFs may shrink by very little — we show the real result
          instead of a promised one.
        </p>
      )}
    </div>
  )
}
