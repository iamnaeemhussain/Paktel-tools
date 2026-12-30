import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { errorMessage, formatBytes, outputFileNameSafe } from '../../lib/utils'
import { IMAGE_ACCEPT } from './imageLib'
import { ImageResult, useWorkImage } from './workbench'

/** Resize to a target file size (KB) by trying quality levels, then dimensions. */
export function TargetSizeTool({ targetKb, format = 'jpg' }: { targetKb: number; format?: 'jpg' | 'webp' }) {
  const { image, error, load, reset, setError } = useWorkImage()
  const [target, setTarget] = useState(targetKb)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const compress = async () => {
    if (!image) return
    setBusy(true)
    setError(null)
    setResult(null)
    setMessage(null)
    const mime = format === 'webp' ? 'image/webp' : 'image/jpeg'
    const limit = Math.max(5, target) * 1024
    try {
      let best: Blob | null = null
      let scale = 1
      for (let attempt = 0; attempt < 6; attempt++) {
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(image.canvas, 0, 0, canvas.width, canvas.height)

        let low = 0.2
        let high = 0.96
        let candidate: Blob | null = null
        for (let i = 0; i < 7; i++) {
          const quality = (low + high) / 2
          const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, mime, quality))
          if (!blob) break
          if (blob.size <= limit) {
            candidate = blob
            low = quality
          } else {
            high = quality
          }
        }
        if (candidate) {
          best = candidate
          break
        }
        scale *= 0.8
      }
      if (!best) throw new Error('Could not reach that file size even at low quality. Try a larger target or a smaller image.')
      setResult(best)
      setMessage(
        best.size <= limit
          ? `Reached ${formatBytes(best.size)}, under your ${target} KB target.`
          : `The smallest possible version is ${formatBytes(best.size)} — larger than ${target} KB.`,
      )
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!image) {
    return (
      <div className="space-y-3">
        <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint={`Compresses towards ${targetKb} KB while keeping the aspect ratio.`} />
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
        <img src={image.url} alt="" className="h-11 w-11 rounded-lg object-cover ring-1 ring-sand-300" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{image.file.name}</p>
          <p className="text-xs text-slate-500">{image.width} × {image.height} px · {formatBytes(image.file.size)}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { reset(); setResult(null); setMessage(null) }}>Change image</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`Target size — ${target} KB`} htmlFor="ts-target" hint="Common limits: 20 KB for ID photos, 50 KB for exam forms, 100 KB for job portals, 200 KB for email.">
          <input id="ts-target" type="range" min={10} max={2000} step={10} value={target} onChange={(e) => setTarget(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label="Output format" htmlFor="ts-format">
          <p id="ts-format" className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm text-slate-700">
            {format === 'webp' ? 'WebP — smaller at the same quality' : 'JPG — universal compatibility'}
          </p>
        </Field>
      </div>
      <Button onClick={compress} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? 'Compressing…' : `Compress to ${format.toUpperCase()}`}
      </Button>
      {error && <Alert tone="error">{error}</Alert>}
      {message && !error && <Alert tone="success">{message}</Alert>}
      <ImageResult blob={result} filename={outputFileNameSafe(image.file.name, format)} note="Quality and dimensions are reduced only as much as needed to hit the target." />
      <p className="text-xs text-slate-500">Compression is done with the browser’s own encoder, so results vary slightly between browsers and operating systems.</p>
    </div>
  )
}

/** Crop-to-fill an image to a fixed social media size. */
const PRESETS = {
  'instagram-post': { w: 1080, h: 1080, label: 'Instagram post (1080 × 1080)' },
  'instagram-story': { w: 1080, h: 1920, label: 'Instagram / WhatsApp status (1080 × 1920)' },
  'facebook-post': { w: 1200, h: 630, label: 'Facebook / LinkedIn link post (1200 × 630)' },
  'facebook-cover': { w: 851, h: 315, label: 'Facebook cover (851 × 315)' },
  'youtube-thumbnail': { w: 1280, h: 720, label: 'YouTube thumbnail (1280 × 720)' },
  'twitter-header': { w: 1500, h: 500, label: 'X / Twitter header (1500 × 500)' },
  'pinterest-pin': { w: 1000, h: 1500, label: 'Pinterest pin (1000 × 1500)' },
} as const

export function SocialSizeTool({ preset }: { preset: keyof typeof PRESETS }) {
  const { image, error, load, reset, setError } = useWorkImage()
  const [choice, setChoice] = useState<keyof typeof PRESETS>(preset)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)

  const dimensions = PRESETS[choice]

  const build = async () => {
    if (!image) return
    setBusy(true)
    setResult(null)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = dimensions.w
      canvas.height = dimensions.h
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, dimensions.w, dimensions.h)
      const scale = Math.max(dimensions.w / image.width, dimensions.h / image.height) * zoom
      const drawW = image.width * scale
      const drawH = image.height * scale
      ctx.drawImage(
        image.canvas,
        (dimensions.w - drawW) / 2 + (offset.x / 100) * dimensions.w * 0.5,
        (dimensions.h - drawH) / 2 + (offset.y / 100) * dimensions.h * 0.5,
        drawW,
        drawH,
      )
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.92))
      if (!blob) throw new Error('The image could not be encoded.')
      setResult(blob)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!image) {
    return (
      <div className="space-y-3">
        <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint="Cropped to an exact pixel size, ready to upload." />
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
        <img src={image.url} alt="" className="h-11 w-11 rounded-lg object-cover ring-1 ring-sand-300" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{image.file.name}</p>
          <p className="text-xs text-slate-500">{image.width} × {image.height} px</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { reset(); setResult(null) }}>Change image</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Preset size" htmlFor="social-preset">
          <select id="social-preset" value={choice} onChange={(e) => setChoice(e.target.value as keyof typeof PRESETS)} className={inputClass}>
            {Object.entries(PRESETS).map(([key, p]) => <option key={key} value={key}>{p.label}</option>)}
          </select>
        </Field>
        <Field label={`Zoom — ${zoom.toFixed(2)}×`} htmlFor="social-zoom">
          <input id="social-zoom" type="range" min={1} max={2.5} step={0.02} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Shift X" htmlFor="social-x">
            <input id="social-x" type="range" min={-100} max={100} value={offset.x} onChange={(e) => setOffset({ ...offset, x: Number(e.target.value) })} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
          <Field label="Shift Y" htmlFor="social-y">
            <input id="social-y" type="range" min={-100} max={100} value={offset.y} onChange={(e) => setOffset({ ...offset, y: Number(e.target.value) })} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
        </div>
      </div>

      <div className="flex justify-center rounded-xl border border-sand-200 bg-sand-100 p-3">
        <div className="relative overflow-hidden rounded-lg bg-white shadow-sm" style={{ width: 280, height: (280 * dimensions.h) / dimensions.w }}>
          <img
            src={image.url}
            alt="Crop preview"
            className="absolute"
            style={{
              width: `${(Math.max(280 / image.width, ((280 * dimensions.h) / dimensions.w) / image.height) * zoom) * image.width}px`,
              left: `calc(50% + ${(offset.x / 100) * 280 * 0.5}px)`,
              top: `calc(50% + ${(offset.y / 100) * ((280 * dimensions.h) / dimensions.w) * 0.5}px)`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        </div>
      </div>

      <Button onClick={build} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Export {dimensions.w} × {dimensions.h} JPG
      </Button>
      <ImageResult blob={result} filename={`pak-tel-${choice}.jpg`} />
    </div>
  )
}
