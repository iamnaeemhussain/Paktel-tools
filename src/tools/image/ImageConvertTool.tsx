import { useEffect, useRef, useState } from 'react'
import { Download, FileArchive, Loader2, Trash2, ImageIcon } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, encodeImage, errorMessage, formatBytes, uid } from '../../lib/utils'
import { decodeToCanvas, outputFileName } from './imageLib'
import { FORMATS, type FormatKey } from '../../data/formats'

type Item = {
  id: string
  file: File
  canvas?: HTMLCanvasElement
  width: number
  height: number
  output?: Blob
  status: 'ready' | 'working' | 'done' | 'error'
  error?: string
  preview?: string
}

export function ImageConvertTool({
  from,
  to,
  qualityEnabled = true,
  showBackground = false,
  maxFiles = 30,
}: {
  from: FormatKey
  to: FormatKey
  qualityEnabled?: boolean
  showBackground?: boolean
  maxFiles?: number
}) {
  const [items, setItems] = useState<Item[]>([])
  const [quality, setQuality] = useState(90)
  const [background, setBackground] = useState('#ffffff')
  const [busy, setBusy] = useState(false)
  const [zipBusy, setZipBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const target = FORMATS[to]
  const source = FORMATS[from]

  const add = async (files: File[]) => {
    setError(null)
    const next: Item[] = []
    for (const file of files.slice(0, maxFiles)) {
      try {
        const decoded = await decodeToCanvas(file)
        let preview: string | undefined
        if (from !== 'svg' && from !== 'heic') {
          preview = URL.createObjectURL(file)
          urls.current.push(preview)
        }
        next.push({ id: uid(), file, canvas: decoded.canvas, width: decoded.width, height: decoded.height, status: 'ready', preview })
      } catch (err) {
        next.push({ id: uid(), file, width: 0, height: 0, status: 'error', error: errorMessage(err) })
      }
    }
    setItems((prev) => [...prev, ...next])
  }

  const convertAll = async () => {
    setBusy(true)
    setError(null)
    for (const item of items) {
      if (!item.canvas || item.output) continue
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'working' } : i)))
      try {
        const blob = await encodeImage(
          item.canvas,
          item.width,
          item.height,
          target.mime,
          quality / 100,
          target.alpha ? undefined : background,
        )
        setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'done', output: blob } : i)))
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
        let name = outputFileName(item.file.name, target.ext)
        let n = 1
        while (used.has(name)) name = `${outputFileName(item.file.name, target.ext).replace(new RegExp(`\\.${target.ext}$`), '')}-${n++}.${target.ext}`
        used.add(name)
        zip.file(name, item.output!)
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `pak-tel-${from}-to-${to}.zip`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setZipBusy(false)
    }
  }

  const doneCount = items.filter((i) => i.output).length

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={source.accept}
        multiple
        onFiles={add}
        title={`Select ${source.label} ${source.key === 'heic' ? 'photos' : 'images'}`}
        hint={`Up to ${maxFiles} files · ${source.label} in, ${target.label} out · processed on your device`}
      />

      {items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {qualityEnabled && target.lossy && (
              <Field label={`${target.label} quality — ${quality}%`} htmlFor="conv-quality" hint="85–92% is visually lossless on screen and keeps files small.">
                <input id="conv-quality" type="range" min={40} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
              </Field>
            )}
            {showBackground && !target.alpha && (
              <Field label="Background colour" htmlFor="conv-bg" hint={`${source.label} may contain transparency; ${target.label} needs a solid colour.`}>
                <div className="flex items-center gap-2">
                  <input id="conv-bg" type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-sand-300" />
                  <input aria-label="Background hex value" value={background} onChange={(e) => setBackground(e.target.value)} className={`${inputClass} w-32 font-mono uppercase`} />
                  {['#ffffff', '#000000', '#f1f5f9'].map((c) => (
                    <button key={c} onClick={() => setBackground(c)} aria-label={`Use ${c}`} className="h-8 w-8 rounded-md border border-sand-300" style={{ background: c }} />
                  ))}
                </div>
              </Field>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={convertAll} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImageIcon className="h-4 w-4" aria-hidden="true" />}
              {busy ? 'Converting…' : `Convert to ${target.label}`}
            </Button>
            <Button variant="secondary" onClick={downloadZip} disabled={!doneCount || zipBusy}>
              <FileArchive className="h-4 w-4" aria-hidden="true" /> {zipBusy ? 'Building ZIP…' : `Download all (${doneCount})`}
            </Button>
            <Button variant="ghost" onClick={() => setItems([])} disabled={busy}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
            </Button>
          </div>

          {error && <Alert tone="error">{error}</Alert>}

          <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl border border-sand-200 bg-white">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <div className="checker h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                  {item.preview && <img src={item.preview} alt={`Preview of ${item.file.name}`} className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-900">{item.file.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatBytes(item.file.size)}
                    {item.output && (
                      <>
                        {' → '}
                        <span className="font-medium text-emerald-700">{formatBytes(item.output.size)}</span> · {target.label} ready
                      </>
                    )}
                    {item.width > 0 && ` · ${item.width}×${item.height}`}
                  </p>
                  {item.error && <p className="mt-1 text-xs text-rose-700">{item.error}</p>}
                </div>
                {item.status === 'working' && <Loader2 className="h-4 w-4 animate-spin text-slate-400" aria-hidden="true" />}
                {item.output && (
                  <Button size="sm" onClick={() => downloadBlob(item.output!, outputFileName(item.file.name, target.ext))}>
                    <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
