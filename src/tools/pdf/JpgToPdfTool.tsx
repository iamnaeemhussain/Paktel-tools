import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Download, Loader2, Trash2, FileText } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, encodeImage, errorMessage, formatBytes, uid } from '../../lib/utils'
import { decodeToCanvas, IMAGE_ACCEPT } from '../image/imageLib'
import { PAGE_SIZES, type PageSizeKey } from './pdfLib'

type Item = {
  id: string
  file: File
  canvas?: HTMLCanvasElement
  w: number
  h: number
  preview?: string
  error?: string
}

export function JpgToPdfTool() {
  const [items, setItems] = useState<Item[]>([])
  const [pageSize, setPageSize] = useState<PageSizeKey>('a4')
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait')
  const [marginMm, setMarginMm] = useState(10)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState<Blob | null>(null)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const add = async (files: File[]) => {
    setError(null)
    setOutput(null)
    const next: Item[] = []
    for (const file of files) {
      try {
        const decoded = await decodeToCanvas(file)
        const preview = URL.createObjectURL(file)
        urls.current.push(preview)
        next.push({ id: uid(), file, canvas: decoded.canvas, w: decoded.width, h: decoded.height, preview })
      } catch (err) {
        next.push({ id: uid(), file, w: 0, h: 0, error: errorMessage(err) })
      }
    }
    setItems((prev) => [...prev, ...next])
  }

  const move = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev]
      const target = index + dir
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
    setOutput(null)
  }

  const build = async () => {
    const usable = items.filter((i) => i.canvas)
    if (!usable.length) {
      setError('Add at least one readable image first.')
      return
    }
    setBusy(true)
    setError(null)
    setOutput(null)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const doc = await PDFDocument.create()
      const mm = 2.834645669
      const margin = marginMm * mm
      const size = PAGE_SIZES[pageSize]
      doc.setTitle('Created with Pak-Tel Digital Tools')
      doc.setProducer('Pak-Tel Digital Tools (pak-tel.com)')

      for (const item of usable) {
        const canvas = item.canvas!
        // Normalise to JPEG so WebP/PNG/AVIF inputs all embed reliably.
        const scale = Math.min(1, 2400 / Math.max(canvas.width, canvas.height))
        const jpeg = await encodeImage(
          canvas,
          Math.round(canvas.width * scale),
          Math.round(canvas.height * scale),
          'image/jpeg',
          0.92,
          '#ffffff',
        )
        const img = await doc.embedJpg(await jpeg.arrayBuffer())

        if (pageSize === 'fit') {
          const w = img.width * 0.75
          const h = img.height * 0.75
          const page = doc.addPage([w + margin * 2, h + margin * 2])
          page.drawImage(img, { x: margin, y: margin, width: w, height: h })
          continue
        }

        const base = orientation === 'portrait' ? { w: size.w, h: size.h } : { w: size.h, h: size.w }
        const page = doc.addPage([base.w, base.h])
        const availW = base.w - margin * 2
        const availH = base.h - margin * 2
        const ratio = Math.min(availW / img.width, availH / img.height)
        const drawW = img.width * ratio
        const drawH = img.height * ratio
        page.drawImage(img, {
          x: (base.w - drawW) / 2,
          y: (base.h - drawH) / 2,
          width: drawW,
          height: drawH,
        })
      }

      const bytes = await doc.save()
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' })
      setOutput(blob)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <FileDropzone accept={IMAGE_ACCEPT} multiple onFiles={add} title="Select images" hint="JPG, PNG, WebP or AVIF. Each image becomes one page." />

      {items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Page size" htmlFor="pdf-size">
              <select id="pdf-size" value={pageSize} onChange={(e) => { setPageSize(e.target.value as PageSizeKey); setOutput(null) }} className={inputClass}>
                <option value="a4">{PAGE_SIZES.a4.label}</option>
                <option value="letter">{PAGE_SIZES.letter.label}</option>
                <option value="fit">Fit page to image</option>
              </select>
            </Field>
            <Field label="Orientation" htmlFor="pdf-orientation" hint={pageSize === 'fit' ? 'Not used when fitting to the image.' : undefined}>
              <select id="pdf-orientation" value={orientation} onChange={(e) => { setOrientation(e.target.value as typeof orientation); setOutput(null) }} disabled={pageSize === 'fit'} className={inputClass}>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </Field>
            <Field label={`Margin — ${marginMm} mm`} htmlFor="pdf-margin">
              <input id="pdf-margin" type="range" min={0} max={40} step={1} value={marginMm} onChange={(e) => { setMarginMm(Number(e.target.value)); setOutput(null) }} className="w-full accent-[var(--color-gold-600)]" />
            </Field>
          </div>

          <ol className="divide-y divide-sand-200 overflow-hidden rounded-xl border border-sand-200 bg-white">
            {items.map((item, index) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sand-100 text-xs font-bold text-slate-600">{index + 1}</span>
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-sand-100">
                  {item.preview && <img src={item.preview} alt={`Page ${index + 1}: ${item.file.name}`} className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-900">{item.file.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.error ? <span className="text-rose-700">{item.error}</span> : `${item.w} × ${item.h} px · ${formatBytes(item.file.size)}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${item.file.name} up`} className="rounded-md p-1.5 text-slate-500 hover:bg-sand-100 disabled:opacity-30">
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label={`Move ${item.file.name} down`} className="rounded-md p-1.5 text-slate-500 hover:bg-sand-100 disabled:opacity-30">
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button onClick={() => { setItems((prev) => prev.filter((i) => i.id !== item.id)); setOutput(null) }} aria-label={`Remove ${item.file.name}`} className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap gap-2">
            <Button onClick={build} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <FileText className="h-4 w-4" aria-hidden="true" />}
              {busy ? 'Building PDF…' : 'Create PDF'}
            </Button>
            {output && (
              <Button variant="secondary" onClick={() => downloadBlob(output, 'pak-tel-images.pdf')}>
                <Download className="h-4 w-4" aria-hidden="true" /> Download PDF ({formatBytes(output.size)})
              </Button>
            )}
            <Button variant="ghost" onClick={() => { setItems([]); setOutput(null) }}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear all
            </Button>
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          {output && <Alert tone="success">Your PDF is ready — {usable(items)} page{usable(items) === 1 ? '' : 's'}, {formatBytes(output.size)}. Nothing was uploaded.</Alert>}
          {items.some((i) => i.error) && (
            <Alert tone="warn">Some images could not be read and will be skipped. They are marked in red above.</Alert>
          )}
        </>
      )}

      {!items.length && (
        <p className="text-sm text-slate-500">
          Tip: photograph documents straight on, in even light, then crop before converting. Each image becomes exactly
          one page, in the order shown above.
        </p>
      )}
    </div>
  )
}

function usable(items: Item[]) {
  return items.filter((i) => i.canvas).length
}
