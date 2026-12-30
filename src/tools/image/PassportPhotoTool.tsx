import { useEffect, useRef, useState } from 'react'
import { Download, Loader2, Printer, ZoomIn } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { clamp, downloadBlob, errorMessage } from '../../lib/utils'
import { decodeToCanvas, IMAGE_ACCEPT, outputFileName } from './imageLib'

type Preset = { id: string; label: string; wmm: number; hmm: number; note: string }

const PRESETS: Preset[] = [
  { id: 'us', label: 'US passport — 2 × 2 in', wmm: 51, hmm: 51, note: 'Head 25–35 mm chin to crown, plain white background.' },
  { id: 'uk', label: 'UK passport — 35 × 45 mm', wmm: 35, hmm: 45, note: 'Head 29–34 mm. Light grey or cream background.' },
  { id: 'schengen', label: 'Schengen visa — 35 × 45 mm', wmm: 35, hmm: 45, note: 'Head 32–36 mm, plain light background.' },
  { id: 'pk', label: 'Pakistan NICOP / passport — 35 × 45 mm', wmm: 35, hmm: 45, note: 'White background, no shadows.' },
  { id: 'in', label: 'India passport — 51 × 51 mm', wmm: 51, hmm: 51, note: 'White background, full face front.' },
  { id: 'ca', label: 'Canada passport — 50 × 70 mm', wmm: 50, hmm: 70, note: 'Face 31–36 mm chin to crown.' },
]

const DPI = 300
const mmToPx = (mm: number) => Math.round((mm / 25.4) * DPI)

export function PassportPhotoTool() {
  const [preset, setPreset] = useState<Preset>(PRESETS[0])
  const [image, setImage] = useState<{ canvas: HTMLCanvasElement; file: File; preview: string } | null>(null)
  const [zoom, setZoom] = useState(1)
  const [offsetY, setOffsetY] = useState(0)
  const [result, setResult] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null)
  const [sheet, setSheet] = useState<{ blob: Blob; url: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const outW = mmToPx(preset.wmm)
  const outH = mmToPx(preset.hmm)

  const onFiles = async (files: File[]) => {
    setError(null)
    setResult(null)
    setSheet(null)
    try {
      const decoded = await decodeToCanvas(files[0])
      const preview = URL.createObjectURL(files[0])
      urls.current.push(preview)
      setImage({ canvas: decoded.canvas, file: files[0], preview })
      setZoom(1)
      setOffsetY(0)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const render = async () => {
    if (!image) return
    setBusy(true)
    setError(null)
    try {
      const src = image.canvas
      const targetAspect = outW / outH
      const srcAspect = src.width / src.height
      let cropW = src.width
      let cropH = src.height
      if (srcAspect > targetAspect) cropW = src.height * targetAspect
      else cropH = src.width / targetAspect
      cropW /= zoom
      cropH /= zoom

      const sx = (src.width - cropW) / 2
      const maxShift = (src.height - cropH) / 2
      const sy = clamp((src.height - cropH) / 2 + (offsetY / 100) * maxShift, 0, Math.max(0, src.height - cropH))

      const canvas = document.createElement('canvas')
      canvas.width = outW
      canvas.height = outH
      const ctx = canvas.getContext('2d')!
      ctx.imageSmoothingQuality = 'high'
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, outW, outH)
      ctx.drawImage(src, sx, sy, cropW, cropH, 0, 0, outW, outH)
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.95))
      if (!blob) throw new Error('Could not encode the photo.')
      const url = URL.createObjectURL(blob)
      urls.current.push(url)
      setResult({ blob, url, w: outW, h: outH })

      // Printable 4×6 inch sheet at 300 DPI with crop guides
      const sheetCanvas = document.createElement('canvas')
      sheetCanvas.width = 1200
      sheetCanvas.height = 1800
      const sctx = sheetCanvas.getContext('2d')!
      sctx.fillStyle = '#ffffff'
      sctx.fillRect(0, 0, 1200, 1800)
      const gap = 24
      const cols = Math.max(1, Math.floor((1200 - gap) / (outW + gap)))
      const rows = Math.max(1, Math.floor((1800 - gap) / (outH + gap)))
      const startX = (1200 - (cols * outW + (cols - 1) * gap)) / 2
      const startY = (1800 - (rows * outH + (rows - 1) * gap)) / 2
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * (outW + gap)
          const y = startY + r * (outH + gap)
          sctx.drawImage(canvas, x, y, outW, outH)
          sctx.strokeStyle = '#cbd5e1'
          sctx.lineWidth = 1
          sctx.strokeRect(x + 0.5, y + 0.5, outW - 1, outH - 1)
        }
      }
      const sheetBlob = await new Promise<Blob | null>((res) => sheetCanvas.toBlob(res, 'image/jpeg', 0.95))
      if (sheetBlob) {
        const sheetUrl = URL.createObjectURL(sheetBlob)
        urls.current.push(sheetUrl)
        setSheet({ blob: sheetBlob, url: sheetUrl })
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      {!image ? (
        <FileDropzone accept={IMAGE_ACCEPT} onFiles={onFiles} title="Select your photo" hint="A plain background and even lighting give the best result." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="flex flex-wrap gap-2">
              <img src={image.preview} alt="Your uploaded photo" className="h-16 w-16 rounded-lg object-cover ring-1 ring-sand-300" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900">{image.file.name}</p>
                <p className="text-xs text-slate-500">
                  {image.canvas.width} × {image.canvas.height} px · output {outW} × {outH} px at {DPI} DPI
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setImage(null); setResult(null); setSheet(null) }}>
                Change photo
              </Button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Photo size" htmlFor="passport-preset" hint={preset.note}>
                <select id="passport-preset" value={preset.id} onChange={(e) => setPreset(PRESETS.find((p) => p.id === e.target.value)!)} className={inputClass}>
                  {PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </Field>
              <div className="space-y-3">
                <Field label={`Zoom — ${zoom.toFixed(2)}×`} htmlFor="passport-zoom">
                  <input id="passport-zoom" type="range" min={1} max={2.5} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
                </Field>
                <Field label={`Vertical position — ${offsetY}`} htmlFor="passport-offset">
                  <input id="passport-offset" type="range" min={-100} max={100} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
                </Field>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              <Button onClick={render} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ZoomIn className="h-4 w-4" aria-hidden="true" />}
                {busy ? 'Creating photo…' : 'Create passport photo'}
              </Button>
              {result && (
                <Button variant="secondary" onClick={() => downloadBlob(result.blob, outputFileName(image.file.name, 'jpg'))}>
                  <Download className="h-4 w-4" aria-hidden="true" /> Download photo
                </Button>
              )}
              {sheet && (
                <Button variant="secondary" onClick={() => downloadBlob(sheet.blob, 'pak-tel-passport-sheet-4x6.jpg')}>
                  <Printer className="h-4 w-4" aria-hidden="true" /> Download print sheet
                </Button>
              )}
            </div>

            {error && <Alert tone="error" className="mt-4">{error}</Alert>}
            <Alert tone="info" className="mt-4">
              Requirements vary and change. Always confirm the current photo rules on the official website of the authority
              you are applying to before submitting or printing.
            </Alert>
          </div>

          <div className="rounded-2xl border border-sand-200 bg-sand-50 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Result preview</p>
            <div className="mx-auto overflow-hidden rounded-lg bg-white shadow-sm" style={{ width: '100%', maxWidth: 240 }}>
              {result ? (
                <img src={result.url} alt="Generated passport photo preview" className="block h-auto w-full" />
              ) : (
                <div className="grid aspect-square place-items-center bg-sand-100 p-4 text-center text-xs text-slate-500">
                  <span>
                    {preset.wmm} × {preset.hmm} mm
                    <br />
                    Select “Create passport photo” to preview the crop.
                  </span>
                </div>
              )}
            </div>
            {sheet && (
              <figure className="mt-4">
                <img src={sheet.url} alt="Printable 4 by 6 inch sheet of passport photos" className="w-full rounded-lg ring-1 ring-sand-300" />
                <figcaption className="mt-1 text-xs text-slate-500">4 × 6 in print sheet at 300 DPI</figcaption>
              </figure>
            )}
          </div>
        </div>
      )}
      {!image && error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
