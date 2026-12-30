import { useCallback, useEffect, useRef, useState } from 'react'
import { Download, FileArchive, Loader2, RotateCcw, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, formatBytes, errorMessage, uid } from '../../lib/utils'
import { HEIC_ACCEPT, heicToJpegBlob, outputFileName } from './imageLib'

type Item = {
  id: string
  file: File
  status: 'working' | 'done' | 'error'
  output?: Blob
  previewUrl?: string
  error?: string
}

export function HeicToJpgTool() {
  const [items, setItems] = useState<Item[]>([])
  const [quality, setQuality] = useState(85)
  const [busy, setBusy] = useState(false)
  const [zipBusy, setZipBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const urls = useRef<string[]>([])

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const convert = useCallback(
    async (file: File, id: string, q: number) => {
      try {
        const blob = await heicToJpegBlob(file, q / 100)
        const url = URL.createObjectURL(blob)
        urls.current.push(url)
        setItems((prev) =>
          prev.map((it) => (it.id === id ? { ...it, status: 'done', output: blob, previewUrl: url } : it)),
        )
      } catch (err) {
        setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status: 'error', error: errorMessage(err) } : it)))
      }
    },
    [],
  )

  const addFiles = async (files: File[]) => {
    const fresh: Item[] = files.map((file) => ({ id: uid(), file, status: 'working' }))
    setItems((prev) => [...prev, ...fresh])
    setBusy(true)
    for (const item of fresh) {
      await convert(item.file, item.id, quality)
    }
    setBusy(false)
  }

  const reconvertAll = async () => {
    setBusy(true)
    setNotice(null)
    const done = items.filter((i) => i.status === 'done')
    for (const item of done) {
      await convert(item.file, item.id, quality)
    }
    setBusy(false)
  }

  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id))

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
      const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' })
      downloadBlob(blob, 'pak-tel-heic-to-jpg.zip')
    } catch (err) {
      setNotice(errorMessage(err))
    } finally {
      setZipBusy(false)
    }
  }

  const reset = () => {
    urls.current.forEach((u) => URL.revokeObjectURL(u))
    urls.current = []
    setItems([])
    setNotice(null)
  }

  const doneCount = items.filter((i) => i.status === 'done').length
  const errorCount = items.filter((i) => i.status === 'error').length

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={`${HEIC_ACCEPT},image/jpeg`}
        multiple
        onFiles={addFiles}
        title="Select HEIC photos"
        hint="Supports .heic and .heif — up to 40 photos at a time. Files stay on your device."
      />

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label={`JPG quality — ${quality}%`} htmlFor="heic-quality" hint="80–90% is ideal for sharing. Higher keeps more detail and creates larger files.">
          <input
            id="heic-quality"
            type="range"
            min={50}
            max={100}
            step={1}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-[var(--color-gold-600)]"
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={reconvertAll} disabled={busy || !doneCount}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Re-convert at {quality}%
          </Button>
          {items.length > 0 && (
            <Button variant="ghost" onClick={reset}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
            </Button>
          )}
        </div>
      </div>

      {items.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50 px-4 py-3 text-sm">
            <span className="text-slate-600">
              <strong className="text-ink-900">{doneCount}</strong> converted
              {errorCount > 0 && <span className="text-rose-700"> · {errorCount} failed</span>}
              {busy && (
                <span className="ml-2 inline-flex items-center gap-1.5 text-ink-800">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> working…
                </span>
              )}
            </span>
            <Button onClick={downloadZip} disabled={!doneCount || zipBusy}>
              <FileArchive className="h-4 w-4" aria-hidden="true" />
              {zipBusy ? 'Building ZIP…' : `Download all as ZIP (${doneCount})`}
            </Button>
          </div>

          <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl border border-sand-200 bg-white">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-sand-100">
                  {item.previewUrl ? (
                    <img src={item.previewUrl} alt={`Converted preview of ${item.file.name}`} className="h-full w-full object-cover" />
                  ) : item.status === 'working' ? (
                    <Loader2 className="h-5 w-5 animate-spin text-slate-400" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-rose-500" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-900">{item.file.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {formatBytes(item.file.size)}
                    {item.output && (
                      <>
                        {' → '}
                        <span className="font-medium text-emerald-700">{formatBytes(item.output.size)}</span>
                      </>
                    )}
                  </p>
                  {item.error && <p className="mt-1 text-xs text-rose-700">{item.error}</p>}
                </div>
                {item.status === 'done' && item.output ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="hidden items-center gap-1 text-xs font-medium text-emerald-700 sm:flex">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> JPG ready
                    </span>
                    <Button size="sm" onClick={() => downloadBlob(item.output!, outputFileName(item.file.name, 'jpg'))}>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">Download</span>
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => remove(item.id)} aria-label={`Remove ${item.file.name}`}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {notice && <Alert tone="error">{notice}</Alert>}
      {items.some((i) => i.status === 'error') && (
        <Alert tone="warn">
          Some files could not be converted. HEIC files protected by an unusual encoder, Live Photo bundles and
          corrupted downloads usually fail. Try exporting the photo again from the Photos app.
        </Alert>
      )}
      {items.length === 0 && (
        <Alert tone="info">
          Nothing is uploaded. Conversion uses a WebAssembly HEIC decoder that runs on your own processor — a 10 MB
          batch of photos never touches the network.
        </Alert>
      )}
    </div>
  )
}
