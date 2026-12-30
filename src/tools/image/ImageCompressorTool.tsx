import { useEffect, useRef, useState } from 'react'
import { Download, FileArchive, Loader2, Trash2, Sparkles } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, encodeImage, errorMessage, formatBytes, uid } from '../../lib/utils'
import { decodeToCanvas, IMAGE_ACCEPT, outputFileName } from './imageLib'

type Item = {
  id: string
  file: File
  width: number
  height: number
  canvas?: HTMLCanvasElement
  status: 'ready' | 'working' | 'done' | 'error'
  output?: Blob
  preview?: string
  error?: string
}

export function ImageCompressorTool() {
  const [items, setItems] = useState<Item[]>([])
  const [quality, setQuality] = useState(75)
  const [maxWidth, setMaxWidth] = useState('')
  const [busy, setBusy] = useState(false)
  const [zipBusy, setZipBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const add = async (files: File[]) => {
    setError(null)
    const next: Item[] = []
    for (const file of files) {
      try {
        const decoded = await decodeToCanvas(file)
        next.push({
          id: uid(),
          file,
          width: decoded.width,
          height: decoded.height,
          canvas: decoded.canvas,
          status: 'ready',
          preview: URL.createObjectURL(file),
        })
        urls.current.push(next[next.length - 1].preview!)
      } catch (err) {
        next.push({ id: uid(), file, width: 0, height: 0, status: 'error', error: errorMessage(err) })
      }
    }
    setItems((prev) => [...prev, ...next])
  }

  const compressAll = async () => {
    setBusy(true)
    setError(null)
    const limit = Number(maxWidth) || 0
    for (const item of items) {
      if (!item.canvas || item.status === 'error') continue
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'working' } : i)))
      try {
        const scale = limit && item.width > limit ? limit / item.width : 1
        const w = Math.round(item.width * scale)
        const h = Math.round(item.height * scale)
        const blob = await encodeImage(item.canvas, w, h, 'image/jpeg', quality / 100, '#ffffff')
        setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'done', output: blob } : i)))
      } catch (err) {
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, status: 'error', error: errorMessage(err) } : i)),
        )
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
        let name = outputFileName(item.file.name, 'jpg')
        let n = 1
        while (used.has(name)) name = `${outputFileName(item.file.name, 'jpg').replace(/\.jpg$/, '')}-${n++}.jpg`
        used.add(name)
        zip.file(name, item.output!)
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'pak-tel-compressed-images.zip')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setZipBusy(false)
    }
  }

  const originalTotal = items.reduce((sum, i) => sum + i.file.size, 0)
  const newTotal = items.reduce((sum, i) => sum + (i.output?.size ?? 0), 0)
  const doneCount = items.filter((i) => i.output).length

  return (
    <div className="space-y-5">
      <FileDropzone accept={IMAGE_ACCEPT} multiple onFiles={add} title="Select images to compress" hint="JPG, PNG, WebP, AVIF or GIF · batch supported" />

      {(items.length > 0 || error) && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`Quality — ${quality}%`} htmlFor="compress-quality" hint="70–80% is usually indistinguishable on screen at half the size.">
              <input id="compress-quality" type="range" min={20} max={95} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
            </Field>
            <Field label="Max width in pixels (optional)" htmlFor="compress-width" hint="Leave empty to keep original dimensions.">
              <input id="compress-width" type="number" min={64} max={12000} placeholder="e.g. 1600" value={maxWidth} onChange={(e) => setMaxWidth(e.target.value)} className={inputClass} />
            </Field>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={compressAll} disabled={busy || !items.length}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
              {busy ? 'Compressing…' : `Compress ${items.length || ''} image${items.length === 1 ? '' : 's'}`}
            </Button>
            <Button variant="secondary" onClick={downloadZip} disabled={!doneCount || zipBusy}>
              <FileArchive className="h-4 w-4" aria-hidden="true" /> {zipBusy ? 'Building ZIP…' : `Download all (${doneCount})`}
            </Button>
            <Button variant="ghost" onClick={() => setItems([])} disabled={busy}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
            </Button>
          </div>

          {doneCount > 0 && (
            <Alert tone="success">
              Total: {formatBytes(originalTotal)} → <strong>{formatBytes(newTotal)}</strong>{' '}
              {originalTotal > 0 && `(${Math.round((1 - newTotal / originalTotal) * 100)}% smaller)`}
            </Alert>
          )}

          {error && <Alert tone="error">{error}</Alert>}

          <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl border border-sand-200 bg-white">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                  {item.preview && <img src={item.preview} alt={`Preview of ${item.file.name}`} className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-900">{item.file.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatBytes(item.file.size)}
                    {item.output && (
                      <>
                        {' → '}
                        <span className="font-medium text-emerald-700">{formatBytes(item.output.size)}</span>
                        {item.output.size < item.file.size && (
                          <span className="text-emerald-600"> (−{Math.round((1 - item.output.size / item.file.size) * 100)}%)</span>
                        )}
                      </>
                    )}
                  </p>
                  {item.error && <p className="mt-1 text-xs text-rose-700">{item.error}</p>}
                </div>
                {item.status === 'working' && <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-hidden="true" />}
                {item.output && (
                  <Button size="sm" onClick={() => downloadBlob(item.output!, outputFileName(item.file.name, 'jpg'))}>
                    <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {!items.length && !error && (
        <Alert tone="info">Compression happens on your own device. Nothing is uploaded, and there is no daily limit.</Alert>
      )}
    </div>
  )
}
