import { useEffect, useRef, useState } from 'react'
import { Download, FileArchive, Loader2, Trash2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, encodeImage, errorMessage, formatBytes, uid } from '../../lib/utils'
import { decodeToCanvas, outputFileName } from './imageLib'

type Item = {
  id: string
  file: File
  canvas?: HTMLCanvasElement
  width: number
  height: number
  output?: Blob
  preview?: string
  status: 'ready' | 'done' | 'error'
  error?: string
}

export function FormatConverterTool({
  accept,
  outputFormat,
  outputExt,
  qualityEnabled = true,
  allowBackground = false,
}: {
  accept: string
  outputFormat: 'image/jpeg' | 'image/png' | 'image/webp'
  outputExt: string
  qualityEnabled?: boolean
  allowBackground?: boolean
}) {
  const [items, setItems] = useState<Item[]>([])
  const [quality, setQuality] = useState(90)
  const [background, setBackground] = useState('#ffffff')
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
        const preview = URL.createObjectURL(file)
        urls.current.push(preview)
        next.push({ id: uid(), file, canvas: decoded.canvas, width: decoded.width, height: decoded.height, preview, status: 'ready' })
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
      if (!item.canvas) continue
      try {
        const blob = await encodeImage(
          item.canvas,
          item.width,
          item.height,
          outputFormat,
          quality / 100,
          allowBackground && outputFormat === 'image/jpeg' ? background : undefined,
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
        let name = outputFileName(item.file.name, outputExt)
        let n = 1
        while (used.has(name)) name = `${outputFileName(item.file.name, outputExt).replace(new RegExp(`\\.${outputExt}$`), '')}-${n++}.${outputExt}`
        used.add(name)
        zip.file(name, item.output!)
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `pak-tel-${outputExt}-images.zip`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setZipBusy(false)
    }
  }

  const doneCount = items.filter((i) => i.output).length

  return (
    <div className="space-y-5">
      <FileDropzone accept={accept} multiple onFiles={add} title="Select images" hint="You can convert several images at once." />

      {items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {qualityEnabled && (
              <Field label={`${outputExt.toUpperCase()} quality — ${quality}%`} htmlFor="fmt-quality">
                <input id="fmt-quality" type="range" min={50} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
              </Field>
            )}
            {allowBackground && outputFormat === 'image/jpeg' && (
              <Field label="Background colour" htmlFor="fmt-bg" hint="Transparent areas are filled with this colour in JPG.">
                <div className="flex items-center gap-2">
                  <input id="fmt-bg" type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-sand-300" />
                  <input aria-label="Background hex value" value={background} onChange={(e) => setBackground(e.target.value)} className={`${inputClass} w-32 font-mono uppercase`} />
                  <div className="flex gap-1">
                    {['#ffffff', '#000000', '#f1f5f9'].map((c) => (
                      <button key={c} onClick={() => setBackground(c)} aria-label={`Use background ${c}`} className="h-8 w-8 rounded-md border border-sand-300" style={{ background: c }} />
                    ))}
                  </div>
                </div>
              </Field>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={convertAll} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {busy ? 'Converting…' : `Convert to ${outputExt.toUpperCase()}`}
            </Button>
            <Button variant="secondary" onClick={downloadZip} disabled={!doneCount || zipBusy}>
              <FileArchive className="h-4 w-4" aria-hidden="true" /> {zipBusy ? 'Building ZIP…' : `Download all (${doneCount})`}
            </Button>
            <Button variant="ghost" onClick={() => setItems([])}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
            </Button>
          </div>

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
                        <span className="font-medium text-emerald-700">{formatBytes(item.output.size)}</span> · {outputExt.toUpperCase()} ready
                      </>
                    )}
                  </p>
                  {item.error && <p className="mt-1 text-xs text-rose-700">{item.error}</p>}
                </div>
                {item.output && (
                  <Button size="sm" onClick={() => downloadBlob(item.output!, outputFileName(item.file.name, outputExt))}>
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
