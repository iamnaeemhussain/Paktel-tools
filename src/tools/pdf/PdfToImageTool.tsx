import { useState } from 'react'
import { Download, Loader2, Package } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { closePdfjs, openPdfjs, PDF_ACCEPT } from './pdfLib'

type Format = 'jpg' | 'png'

export function PdfToImageTool({ format }: { format: Format }) {
  const [file, setFile] = useState<File | null>(null)
  const [dpi, setDpi] = useState(150)
  const [quality, setQuality] = useState(0.9)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pages, setPages] = useState<{ index: number; blob: Blob; w: number; h: number }[]>([])

  const convert = async (files: File[]) => {
    setFile(files[0])
    setBusy(true)
    setError(null)
    setPages([])
    try {
      const doc = await openPdfjs(files[0])
      const out: { index: number; blob: Blob; w: number; h: number }[] = []
      for (let i = 1; i <= doc.numPages; i++) {
        setProgress(`Rendering page ${i} of ${doc.numPages}…`)
        const page = await doc.getPage(i)
        const viewport = page.getViewport({ scale: dpi / 72 })
        const canvas = document.createElement('canvas')
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas is not available in this browser.')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        await page.render({ canvas, canvasContext: ctx, viewport }).promise
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, format === 'png' ? 'image/png' : 'image/jpeg', format === 'png' ? undefined : quality),
        )
        if (!blob) throw new Error(`Page ${i} could not be converted.`)
        out.push({ index: i, blob, w: canvas.width, h: canvas.height })
        page.cleanup()
      }
      setPages(out)
      await closePdfjs()
    } catch (err) {
      const message = errorMessage(err)
      setError(/password|encrypt/i.test(message) ? message : 'This PDF could not be converted. It may be corrupted or password protected.')
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  const zip = async () => {
    const JSZip = (await import('jszip')).default
    const archive = new JSZip()
    pages.forEach((p) => archive.file(`page-${String(p.index).padStart(2, '0')}.${format}`, p.blob))
    downloadBlob(await archive.generateAsync({ type: 'blob' }), `pak-tel-pdf-${format}.zip`)
  }

  return (
    <div className="space-y-4">
      {!file ? (
        <FileDropzone accept={PDF_ACCEPT} onFiles={convert} title="Select a PDF" hint={`Every page is rendered to a ${format.toUpperCase()} image on your device.`} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink-900">{file.name}</p>
              <p className="text-xs text-slate-500">{formatBytes(file.size)} · {pages.length} image{pages.length === 1 ? '' : 's'} ready</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setFile(null); setPages([]) }}>Change file</Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Resolution" htmlFor="pdf-img-dpi" hint={`${dpi} DPI — higher means larger files and sharper text`}>
              <select id="pdf-img-dpi" value={dpi} onChange={(e) => setDpi(Number(e.target.value))} className={inputClass}>
                <option value={72}>72 DPI (screen)</option>
                <option value={150}>150 DPI (recommended)</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI (print)</option>
              </select>
            </Field>
            {format === 'jpg' && (
              <Field label={`JPEG quality — ${Math.round(quality * 100)}%`} htmlFor="pdf-img-q">
                <input id="pdf-img-q" type="range" min={0.4} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
              </Field>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => file && convert([file])} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? progress || 'Working…' : pages.length ? 'Convert again' : 'Convert to images'}
            </Button>
            {pages.length > 1 && (
              <Button variant="secondary" onClick={zip}>
                <Package className="h-4 w-4" aria-hidden="true" /> Download all as ZIP
              </Button>
            )}
          </div>

          {error && <Alert tone="error">{error}</Alert>}

          {pages.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {pages.map((p) => (
                <div key={p.index} className="rounded-xl border border-sand-200 bg-white p-2">
                  <img src={URL.createObjectURL(p.blob)} alt={`Page ${p.index}`} className="h-40 w-full rounded-lg bg-sand-100 object-contain" />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">Page {p.index} · {p.w}×{p.h}</span>
                    <button
                      onClick={() => downloadBlob(p.blob, `page-${p.index}.${format}`)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-ink-800 hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" /> Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
