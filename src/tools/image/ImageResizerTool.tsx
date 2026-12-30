import { useEffect, useRef, useState } from 'react'
import { Download, ImageIcon, Loader2, Lock, Unlock, Wand2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass, Stat } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, encodeImage, errorMessage, formatBytes, loadImage } from '../../lib/utils'
import { compressToTarget, decodeToCanvas, IMAGE_ACCEPT, MIME, outputFileName } from './imageLib'

type Source = { file: File; width: number; height: number; url: string; canvas: HTMLCanvasElement }
type Result = { blob: Blob; url: string; width: number; height: number; quality: number; met: boolean }

const KB_PRESETS = [20, 50, 100, 200, 500]

export function ImageResizerTool() {
  const [source, setSource] = useState<Source | null>(null)
  const [mode, setMode] = useState<'size' | 'dimensions'>('size')
  const [targetKb, setTargetKb] = useState(50)
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [lockAspect, setLockAspect] = useState(true)
  const [format, setFormat] = useState<'jpg' | 'png' | 'webp'>('jpg')
  const [quality, setQuality] = useState(85)
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [warn, setWarn] = useState<string | null>(null)
  const urls = useRef<string[]>([])

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const track = (url: string) => {
    urls.current.push(url)
    return url
  }

  const onFiles = async (files: File[]) => {
    const file = files[0]
    setError(null)
    setWarn(null)
    setResult(null)
    try {
      const decoded = await decodeToCanvas(file)
      const url = track(URL.createObjectURL(file))
      setSource({ file, width: decoded.width, height: decoded.height, url, canvas: decoded.canvas })
      setWidth(decoded.width)
      setHeight(decoded.height)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const onWidth = (value: number) => {
    setWidth(value)
    if (lockAspect && source && value > 0) {
      setHeight(Math.max(1, Math.round((value * source.height) / source.width)))
    }
  }

  const onHeight = (value: number) => {
    setHeight(value)
    if (lockAspect && source && value > 0) {
      setWidth(Math.max(1, Math.round((value * source.width) / source.height)))
    }
  }

  const run = async () => {
    if (!source) return
    setBusy(true)
    setError(null)
    setWarn(null)
    setResult(null)
    try {
      const mime = MIME[format]
      const background = format === 'jpg' ? '#ffffff' : undefined
      if (mode === 'dimensions') {
        if (width < 1 || height < 1) throw new Error('Enter a width and height of at least 1 pixel.')
        if (width > 12000 || height > 12000) throw new Error('Maximum output dimension is 12,000 pixels.')
        const blob = await encodeImage(source.canvas, width, height, mime, quality / 100, background)
        const url = track(URL.createObjectURL(blob))
        setResult({ blob, url, width, height, quality: quality / 100, met: true })
      } else {
        const targetBytes = targetKb * 1024
        const { blob, quality: q, met } = await compressToTarget(source.canvas, mime, targetBytes, {
          background,
          // Allow modest downscaling only when the image is very large.
          resize: (qq) => {
            const max = qq > 0.75 ? 3000 : 2000
            const scale = Math.min(1, max / Math.max(source.width, source.height))
            return { w: Math.round(source.width * scale), h: Math.round(source.height * scale) }
          },
        })
        const dims = await dimsOf(blob)
        const url = track(URL.createObjectURL(blob))
        setResult({ blob, url, width: dims.width, height: dims.height, quality: q, met })
        if (!met) {
          setWarn(
            `Reaching exactly ${targetKb} KB would have made this image unusable. We returned the closest practical result (${formatBytes(
              blob.size,
            )}) at ${Math.round(q * 100)}% quality. Try a smaller output dimension, or choose a slightly larger target.`,
          )
        }
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const dimsOf = async (blob: Blob) => {
    const img = await loadImage(blob)
    return { width: img.naturalWidth, height: img.naturalHeight }
  }

  const reset = () => {
    urls.current.forEach((u) => URL.revokeObjectURL(u))
    urls.current = []
    setSource(null)
    setResult(null)
    setError(null)
    setWarn(null)
  }

  return (
    <div className="space-y-5">
      {!source && (
        <FileDropzone
          accept={IMAGE_ACCEPT}
          onFiles={onFiles}
          title="Select an image"
          hint="JPG, PNG, WebP, AVIF or GIF. Maximum 40 megapixels."
        />
      )}

      {source && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <img src={source.url} alt="Your original image" className="h-16 w-16 rounded-lg object-cover ring-1 ring-slate-200" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{source.file.name}</p>
              <p className="text-xs text-slate-500">
                {source.width} × {source.height} px · {formatBytes(source.file.size)}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={reset}>
              Choose another
            </Button>
          </div>

          <div role="tablist" aria-label="Resize method" className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {[
              { id: 'size', label: 'Target file size (KB)' },
              { id: 'dimensions', label: 'Exact dimensions (px)' },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => setMode(tab.id as typeof mode)}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  mode === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {mode === 'size' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Target size (KB)" htmlFor="target-kb">
                <div className="flex flex-wrap gap-2">
                  {KB_PRESETS.map((kb) => (
                    <button
                      key={kb}
                      onClick={() => setTargetKb(kb)}
                      aria-pressed={targetKb === kb}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                        targetKb === kb
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {kb} KB
                    </button>
                  ))}
                  <input
                    id="target-kb"
                    type="number"
                    min={5}
                    max={10000}
                    value={targetKb}
                    onChange={(e) => setTargetKb(Math.max(1, Number(e.target.value)))}
                    className={`${inputClass} w-24`}
                    aria-label="Custom target size in kilobytes"
                  />
                </div>
              </Field>
              <Field label="Output format" htmlFor="resize-format" hint="JPG is smallest for photos. PNG keeps transparency.">
                <select id="resize-format" value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className={inputClass}>
                  <option value="jpg">JPG</option>
                  <option value="png">PNG</option>
                  <option value="webp">WebP</option>
                </select>
              </Field>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-4">
              <Field label="Width (px)" htmlFor="resize-width">
                <input id="resize-width" type="number" min={1} max={12000} value={width} onChange={(e) => onWidth(Number(e.target.value))} className={inputClass} />
              </Field>
              <Field label="Height (px)" htmlFor="resize-height">
                <input id="resize-height" type="number" min={1} max={12000} value={height} onChange={(e) => onHeight(Number(e.target.value))} className={inputClass} />
              </Field>
              <div className="flex items-end pb-1">
                <button
                  onClick={() => setLockAspect((v) => !v)}
                  aria-pressed={lockAspect}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {lockAspect ? <Lock className="h-4 w-4" aria-hidden="true" /> : <Unlock className="h-4 w-4" aria-hidden="true" />}
                  {lockAspect ? 'Aspect locked' : 'Free ratio'}
                </button>
              </div>
              <Field label={`Quality — ${quality}%`} htmlFor="resize-quality">
                <input id="resize-quality" type="range" min={30} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-blue-600" />
              </Field>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={run} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Wand2 className="h-4 w-4" aria-hidden="true" />}
              {busy ? 'Resizing…' : mode === 'size' ? `Resize to ${targetKb} KB` : 'Resize image'}
            </Button>
            {result && (
              <Button variant="secondary" onClick={() => downloadBlob(result.blob, outputFileName(source.file.name, format === 'jpg' ? 'jpg' : format))}>
                <Download className="h-4 w-4" aria-hidden="true" /> Download result
              </Button>
            )}
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          {warn && <Alert tone="warn">{warn}</Alert>}

          {result && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat label="Original size" value={formatBytes(source.file.size)} sub={`${source.width} × ${source.height} px`} />
                <Stat label="New size" value={formatBytes(result.blob.size)} sub={`${result.width} × ${result.height} px`} />
                <Stat
                  label="Saved"
                  value={
                    result.blob.size < source.file.size
                      ? `${Math.round((1 - result.blob.size / source.file.size) * 100)}%`
                      : 'No saving'
                  }
                  sub={`Quality ${Math.round(result.quality * 100)}%`}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <figure className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <figcaption className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" /> Before
                  </figcaption>
                  <img src={source.url} alt="Original image before resizing" className="max-h-64 w-full rounded-lg object-contain" />
                </figure>
                <figure className="rounded-xl border border-blue-200 bg-blue-50/50 p-3">
                  <figcaption className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-blue-700">
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" /> After
                  </figcaption>
                  <img src={result.url} alt="Resized image result" className="max-h-64 w-full rounded-lg object-contain" />
                </figure>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
