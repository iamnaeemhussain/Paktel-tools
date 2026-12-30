import { useCallback, useEffect, useRef, useState } from 'react'
import { Download, FileArchive, Loader2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/tools/ToolUI'
import { downloadBlob, encodeImage, errorMessage, formatBytes } from '../../lib/utils'
import { decodeToCanvas, outputFileName } from './imageLib'

export type WorkImage = {
  file: File
  canvas: HTMLCanvasElement
  width: number
  height: number
  url: string
}

export function useWorkImage() {
  const [image, setImage] = useState<WorkImage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const load = useCallback(async (files: File[]) => {
    setError(null)
    try {
      const decoded = await decodeToCanvas(files[0])
      const url = URL.createObjectURL(files[0])
      urls.current.push(url)
      setImage({ file: files[0], canvas: decoded.canvas, width: decoded.width, height: decoded.height, url })
    } catch (err) {
      setError(errorMessage(err))
      setImage(null)
    }
  }, [])

  const reset = useCallback(() => {
    setImage(null)
    setError(null)
  }, [])

  return { image, error, load, reset, setError }
}

export function ImageResult({
  blob,
  filename,
  info,
  note,
}: {
  blob: Blob | null
  filename: string
  info?: string
  note?: string
}) {
  if (!blob) return null
  const url = URL.createObjectURL(blob)
  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <img src={url} alt="Result preview" className="checker h-16 w-16 rounded-lg object-contain ring-1 ring-emerald-200" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-emerald-900">Ready to download</p>
          <p className="text-xs text-emerald-800/80">{info ?? formatBytes(blob.size)}</p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            downloadBlob(blob, filename)
          }}
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download
        </Button>
      </div>
      {note && <p className="mt-2 text-xs text-emerald-900/80">{note}</p>}
    </div>
  )
}

export function ResultGrid({ items, zipName }: { items: { blob: Blob; name: string }[]; zipName: string }) {
  const [busy, setBusy] = useState(false)
  if (!items.length) return null
  const zip = async () => {
    setBusy(true)
    try {
      const JSZip = (await import('jszip')).default
      const archive = new JSZip()
      items.forEach((i) => archive.file(i.name, i.blob))
      downloadBlob(await archive.generateAsync({ type: 'blob' }), zipName)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-900">{items.length} files ready</p>
        <Button size="sm" variant="secondary" onClick={zip} disabled={busy}>
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />}
          Download ZIP
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {items.map((item) => {
          const url = URL.createObjectURL(item.blob)
          return (
            <figure key={item.name} className="overflow-hidden rounded-lg border border-slate-200">
              <img src={url} alt={item.name} className="checker aspect-square w-full object-contain" />
              <figcaption className="flex items-center justify-between gap-1 px-2 py-1.5">
                <span className="truncate text-[11px] text-slate-500">{item.name}</span>
                <button onClick={() => downloadBlob(item.blob, item.name)} aria-label={`Download ${item.name}`} className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-100">
                  <Download className="h-3 w-3" aria-hidden="true" />
                </button>
              </figcaption>
            </figure>
          )
        })}
      </div>
    </div>
  )
}

/** Render a canvas through a transform function and encode it. */
export async function renderCanvas(
  source: HTMLCanvasElement,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void,
  mime = 'image/png',
  quality = 0.92,
): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available in this browser.')
  ctx.imageSmoothingQuality = 'high'
  draw(ctx, canvas)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality))
  if (!blob) throw new Error('The browser could not encode the result. Try a smaller image.')
  void source
  return blob
}

export const JPEG = 'image/jpeg'
export const PNG = 'image/png'
export { encodeImage, outputFileName, errorMessage }
export { Alert }
