import { useEffect, useRef, useState } from 'react'
import { Download, FileArchive, Loader2, Trash2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { renderPdfToJpegs } from './pdfLib'

type Source = { file: File; pages: number }
type Page = { index: number; blob: Blob; url: string }

export function PdfToJpgTool() {
  const [source, setSource] = useState<Source | null>(null)
  const [dpi, setDpi] = useState(150)
  const [quality, setQuality] = useState(85)
  const [pages, setPages] = useState<Page[]>([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState<string | null>(null)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const onFiles = async (files: File[]) => {
    setError(null)
    setPages([])
    try {
      const { openPdfjs, closePdfjs } = await import('./pdfLib')
      const doc = await openPdfjs(files[0])
      setSource({ file: files[0], pages: doc.numPages })
      await closePdfjs()
    } catch (err) {
      setError(errorMessage(err))
      setSource(null)
    }
  }

  const convert = async () => {
    if (!source) return
    setBusy(true)
    setError(null)
    setPages([])
    try {
      const { pages: rendered, total } = await renderPdfToJpegs(source.file, dpi, quality / 100, (done, all) =>
        setProgress(`Rendering page ${done} of ${all}`),
      )
      const mapped = rendered.map((p) => {
        const url = URL.createObjectURL(p.blob)
        urls.current.push(url)
        return { index: p.index, blob: p.blob, url }
      })
      setPages(mapped)
      setProgress(`${total} page${total === 1 ? '' : 's'} converted`)
    } catch (err) {
      setError(errorMessage(err))
      setProgress('')
    } finally {
      setBusy(false)
    }
  }

  const zip = async () => {
    if (!pages.length) return
    try {
      const JSZip = (await import('jszip')).default
      const archive = new JSZip()
      pages.forEach((p) => archive.file(`page-${String(p.index).padStart(2, '0')}.jpg`, p.blob))
      downloadBlob(await archive.generateAsync({ type: 'blob' }), 'pak-tel-pdf-pages.zip')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="space-y-5">
      {!source ? (
        <FileDropzone accept=".pdf,application/pdf" onFiles={onFiles} title="Select a PDF" hint="All pages are converted at the same resolution." />
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink-900">{source.file.name}</p>
              <p className="text-xs text-slate-500">{source.pages} page{source.pages === 1 ? '' : 's'} · {formatBytes(source.file.size)}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setSource(null); setPages([]) }}>Change file</Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Resolution" htmlFor="pdfjpg-dpi" hint="150 DPI suits screens. 300 DPI suits printing.">
              <select id="pdfjpg-dpi" value={dpi} onChange={(e) => setDpi(Number(e.target.value))} className={inputClass}>
                <option value={96}>96 DPI — small files</option>
                <option value={150}>150 DPI — recommended</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI — print quality</option>
              </select>
            </Field>
            <Field label={`JPG quality — ${quality}%`} htmlFor="pdfjpg-quality">
              <input id="pdfjpg-quality" type="range" min={50} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
            </Field>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={convert} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {busy ? progress || 'Converting…' : 'Convert to JPG'}
            </Button>
            {pages.length > 0 && (
              <Button variant="secondary" onClick={zip}>
                <FileArchive className="h-4 w-4" aria-hidden="true" /> Download all as ZIP
              </Button>
            )}
            <Button variant="ghost" onClick={() => { setSource(null); setPages([]); setProgress('') }}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Start over
            </Button>
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          {progress && !error && <Alert tone="info">{progress}</Alert>}

          {pages.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {pages.map((p) => (
                <li key={p.index} className="overflow-hidden rounded-xl border border-sand-200 bg-white">
                  <img src={p.url} alt={`Page ${p.index} of the PDF converted to JPG`} className="aspect-[3/4] w-full bg-sand-100 object-contain" />
                  <div className="flex items-center justify-between gap-2 p-2">
                    <span className="text-xs text-slate-500">
                      p.{p.index} · {formatBytes(p.blob.size)}
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => downloadBlob(p.blob, `page-${p.index}.jpg`)} aria-label={`Download page ${p.index} as JPG`}>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
