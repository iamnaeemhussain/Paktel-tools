import { useState } from 'react'
import { Download, Loader2, Trash2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { loadPdfLib, parseRange } from './pdfLib'

type Mode = 'extract' | 'remove' | 'organize' | 'rotate' | 'crop'

const LABELS: Record<Mode, { title: string; action: string; hint: string }> = {
  extract: { title: 'Pages to extract', action: 'Extract pages', hint: 'e.g. 1-3 or 2,5,7' },
  remove: { title: 'Pages to remove', action: 'Remove pages', hint: 'e.g. 2 or 1-3,7' },
  organize: { title: 'New page order', action: 'Rearrange pages', hint: 'e.g. 3,1,2 or 4-6,1-3' },
  rotate: { title: 'Pages to rotate', action: 'Rotate pages', hint: 'e.g. all, 1-3 or 2,4' },
  crop: { title: 'Crop margins (mm)', action: 'Crop pages', hint: 'Trim equal margins from every page' },
}

export function PdfPageTool({ mode }: { mode: Mode }) {
  const [file, setFile] = useState<File | null>(null)
  const [pages, setPages] = useState(0)
  const [range, setRange] = useState('')
  const [angle, setAngle] = useState<90 | 180 | 270>(90)
  const [margin, setMargin] = useState(10)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState<Blob | null>(null)

  const onFiles = async (files: File[]) => {
    setError(null)
    setOutput(null)
    try {
      const doc = await loadPdfLib(await files[0].arrayBuffer())
      const count = doc.getPageCount()
      setFile(files[0])
      setPages(count)
      setRange(mode === 'organize' ? Array.from({ length: Math.min(count, 20) }, (_, i) => i + 1).join(',') : `1-${count}`)
    } catch (err) {
      setError(errorMessage(err))
      setFile(null)
    }
  }

  const run = async () => {
    if (!file) return
    setBusy(true)
    setError(null)
    setOutput(null)
    try {
      const { PDFDocument, degrees } = await import('pdf-lib')
      const source = await loadPdfLib(await file.arrayBuffer())

      if (mode === 'crop') {
        const mm = margin * 2.834645669
        for (const page of source.getPages()) {
          const { width, height } = page.getSize()
          if (width - mm * 2 < 20 || height - mm * 2 < 20) continue
          page.setCropBox(mm, mm, width - mm * 2, height - mm * 2)
        }
        const bytes = await source.save()
        setOutput(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
        return
      }

      if (mode === 'rotate') {
        const targets = range.trim().toLowerCase() === 'all' ? source.getPageIndices().map((i) => i + 1) : parseRange(range, pages)
        const all = source.getPages()
        targets.forEach((p) => {
          const page = all[p - 1]
          if (page) page.setRotation(degrees(((page.getRotation().angle ?? 0) + angle) % 360))
        })
        const bytes = await source.save()
        setOutput(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
        return
      }

      const out = await PDFDocument.create()
      if (mode === 'organize') {
        const order = parseRange(range, pages)
        const copied = await out.copyPages(source, order.map((p) => p - 1))
        copied.forEach((p) => out.addPage(p))
      } else {
        const targets = parseRange(range, pages)
        const keep = mode === 'extract' ? targets : source.getPageIndices().map((i) => i + 1).filter((p) => !targets.includes(p))
        if (!keep.length) throw new Error(mode === 'remove' ? 'That would remove every page. Keep at least one.' : 'No pages selected.')
        const copied = await out.copyPages(source, keep.map((p) => p - 1))
        copied.forEach((p) => out.addPage(p))
      }
      const bytes = await out.save()
      setOutput(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const label = LABELS[mode]

  if (!file) return <FileDropzone accept=".pdf,application/pdf" onFiles={onFiles} title="Select a PDF" hint="Your document is read in the browser and never uploaded." />

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{file.name}</p>
          <p className="text-xs text-slate-500">{pages} page{pages === 1 ? '' : 's'} · {formatBytes(file.size)}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { setFile(null); setOutput(null) }}>
          <Trash2 className="h-4 w-4" aria-hidden="true" /> Change file
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {mode === 'crop' ? (
          <Field label={`Margin to trim — ${margin} mm`} htmlFor="crop-margin" hint="Crops the same margin from all four sides of every page.">
            <input id="crop-margin" type="range" min={0} max={50} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
        ) : (
          <Field label={label.title} htmlFor="page-range" hint={label.hint}>
            <input id="page-range" value={range} onChange={(e) => setRange(e.target.value)} className={inputClass} placeholder="1-3" />
          </Field>
        )}
        {mode === 'rotate' && (
          <Field label="Rotation" htmlFor="page-angle">
            <select id="page-angle" value={angle} onChange={(e) => setAngle(Number(e.target.value) as typeof angle)} className={inputClass}>
              <option value={90}>90° clockwise</option>
              <option value={180}>180°</option>
              <option value={270}>270° clockwise</option>
            </select>
          </Field>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={run} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? 'Working…' : label.action}
        </Button>
        {output && (
          <Button variant="secondary" onClick={() => downloadBlob(output, `pak-tel-${mode}.pdf`)}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download ({formatBytes(output.size)})
          </Button>
        )}
      </div>

      {error && <Alert tone="error">{error}</Alert>}
      {output && <Alert tone="success">Done — the new PDF has been created locally. Your original file is unchanged.</Alert>}
      <p className="text-xs text-slate-500">
        Page numbers count the physical pages in the file, starting at 1. Printed page numbers in the footer often differ.
      </p>
    </div>
  )
}
