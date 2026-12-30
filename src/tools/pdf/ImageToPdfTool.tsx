import { useState } from 'react'
import { Download, Loader2, X } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { decodeToCanvas, IMAGE_ACCEPT } from '../image/imageLib'
import { PAGE_SIZES, type PageSizeKey } from './pdfLib'

const MAX_FILES = 30

export function ImageToPdfTool({ title = 'Select images' }: { title?: string }) {
  const [files, setFiles] = useState<File[]>([])
  const [pageSize, setPageSize] = useState<PageSizeKey>('a4')
  const [orientation, setOrientation] = useState<'portrait' | 'landscape' | 'auto'>('auto')
  const [margin, setMargin] = useState(24)
  const [fit, setFit] = useState<'contain' | 'fill'>('contain')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const add = (incoming: File[]) => {
    setError(null)
    setFiles((prev) => [...prev, ...incoming].slice(0, MAX_FILES))
  }

  const build = async () => {
    if (!files.length) return
    setBusy(true)
    setError(null)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const doc = await PDFDocument.create()
      doc.setProducer('Pak-Tel Digital Tools')
      doc.setCreator('Pak-Tel Digital Tools')
      doc.setCreationDate(new Date())

      for (const file of files) {
        const decoded = await decodeToCanvas(file)
        const isPng = decoded.type === 'image/png'
        const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
          decoded.canvas.toBlob(
            (blob) => {
              if (blob) blob.arrayBuffer().then(resolve, reject)
              else reject(new Error(`Could not encode ${file.name}.`))
            },
            isPng ? 'image/png' : 'image/jpeg',
            0.92,
          )
        })
        const image = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)
        const pw = PAGE_SIZES[pageSize].w
        const ph = PAGE_SIZES[pageSize].h
        const autoLandscape = decoded.width > decoded.height
        const useLandscape = orientation === 'landscape' || (orientation === 'auto' && autoLandscape)
        const baseW = pageSize === 'fit' ? image.width + margin * 2 : pw
        const baseH = pageSize === 'fit' ? image.height + margin * 2 : ph
        const pageW = useLandscape ? Math.max(baseW, baseH) : Math.min(baseW, baseH)
        const pageH = useLandscape ? Math.min(baseW, baseH) : Math.max(baseW, baseH)
        const page = doc.addPage([pageW, pageH])

        const availW = pageW - margin * 2
        const availH = pageH - margin * 2
        const scale = fit === 'fill' ? Math.max(availW / image.width, availH / image.height) : Math.min(availW / image.width, availH / image.height)
        const w = image.width * scale
        const h = image.height * scale
        page.drawImage(image, {
          x: (pageW - w) / 2,
          y: (pageH - h) / 2,
          width: w,
          height: h,
        })
      }

      const bytes = await doc.save()
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), 'pak-tel-images.pdf')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <FileDropzone accept={IMAGE_ACCEPT} multiple onFiles={add} title={title} hint={`JPG, PNG, WebP, HEIC, AVIF, GIF and BMP · up to ${MAX_FILES} images`} />

      {files.length > 0 && (
        <>
          <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl border border-sand-200 bg-white">
            {files.map((file, i) => (
              <li key={`${file.name}-${i}`} className="flex items-center gap-3 p-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-sand-100 text-xs font-semibold text-slate-600">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{file.name}</span>
                <span className="text-xs text-slate-500">{formatBytes(file.size)}</span>
                <button
                  onClick={() => setFiles(files.filter((_, idx) => idx !== i))}
                  aria-label={`Remove ${file.name}`}
                  className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Page size" htmlFor="ipdf-size">
              <select id="ipdf-size" value={pageSize} onChange={(e) => setPageSize(e.target.value as PageSizeKey)} className={inputClass}>
                {Object.entries(PAGE_SIZES).map(([key, value]) => (
                  <option key={key} value={key}>{value.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Orientation" htmlFor="ipdf-ori">
              <select id="ipdf-ori" value={orientation} onChange={(e) => setOrientation(e.target.value as typeof orientation)} className={inputClass}>
                <option value="auto">Match each image</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </Field>
            <Field label={`Margin — ${margin} pt`} htmlFor="ipdf-margin">
              <input id="ipdf-margin" type="range" min={0} max={72} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
            </Field>
            <Field label="Image fit" htmlFor="ipdf-fit">
              <select id="ipdf-fit" value={fit} onChange={(e) => setFit(e.target.value as typeof fit)} className={inputClass}>
                <option value="contain">Fit inside page (no cropping)</option>
                <option value="fill">Fill page (may crop edges)</option>
              </select>
            </Field>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={build} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />} {busy ? 'Building PDF…' : `Create PDF (${files.length} page${files.length === 1 ? '' : 's'})`}
            </Button>
            <Button variant="ghost" onClick={() => setFiles([])}>Clear all</Button>
          </div>
        </>
      )}
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
