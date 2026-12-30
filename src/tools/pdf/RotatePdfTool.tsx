import { useState } from 'react'
import { Download, Loader2, RotateCw, Trash2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { loadPdfLib, parseRange } from './pdfLib'

type Source = { file: File; pages: number }

export function RotatePdfTool() {
  const [source, setSource] = useState<Source | null>(null)
  const [angle, setAngle] = useState<90 | 180 | 270>(90)
  const [scope, setScope] = useState<'all' | 'selected'>('all')
  const [range, setRange] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState<Blob | null>(null)

  const onFiles = async (files: File[]) => {
    setError(null)
    setOutput(null)
    try {
      const doc = await loadPdfLib(await files[0].arrayBuffer())
      const pages = doc.getPageCount()
      setSource({ file: files[0], pages })
      setRange(`1-${pages}`)
    } catch (err) {
      setError(errorMessage(err))
      setSource(null)
    }
  }

  const rotate = async () => {
    if (!source) return
    setBusy(true)
    setError(null)
    setOutput(null)
    try {
      const { degrees } = await import('pdf-lib')
      const doc = await loadPdfLib(await source.file.arrayBuffer())
      const targets = scope === 'all' ? doc.getPageIndices().map((i) => i + 1) : parseRange(range, source.pages)
      if (!targets.length) throw new Error('Enter the pages to rotate, for example 1-3.')
      const pages = doc.getPages()
      for (const pageNumber of targets) {
        const page = pages[pageNumber - 1]
        if (!page) continue
        const current = page.getRotation().angle ?? 0
        page.setRotation(degrees((current + angle) % 360))
      }
      const bytes = await doc.save()
      setOutput(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      {!source ? (
        <FileDropzone accept=".pdf,application/pdf" onFiles={onFiles} title="Select a PDF to rotate" hint="One document at a time." />
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{source.file.name}</p>
              <p className="text-xs text-slate-500">{source.pages} page{source.pages === 1 ? '' : 's'} · {formatBytes(source.file.size)}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setSource(null); setOutput(null) }}>Change file</Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Rotation" htmlFor="rotate-angle">
              <select id="rotate-angle" value={angle} onChange={(e) => { setAngle(Number(e.target.value) as typeof angle); setOutput(null) }} className={inputClass}>
                <option value={90}>90° clockwise</option>
                <option value={180}>180°</option>
                <option value={270}>270° (90° anticlockwise)</option>
              </select>
            </Field>
            <Field label="Apply to" htmlFor="rotate-scope">
              <select id="rotate-scope" value={scope} onChange={(e) => { setScope(e.target.value as typeof scope); setOutput(null) }} className={inputClass}>
                <option value="all">All pages</option>
                <option value="selected">Selected pages</option>
              </select>
            </Field>
            {scope === 'selected' && (
              <Field label="Pages" htmlFor="rotate-range" hint={`1-${source.pages} or 2,4,6`}>
                <input id="rotate-range" value={range} onChange={(e) => setRange(e.target.value)} className={inputClass} />
              </Field>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={rotate} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RotateCw className="h-4 w-4" aria-hidden="true" />}
              {busy ? 'Rotating…' : 'Rotate and save'}
            </Button>
            {output && (
              <Button variant="secondary" onClick={() => downloadBlob(output, source.file.name.replace(/\.pdf$/i, '') + '-rotated.pdf')}>
                <Download className="h-4 w-4" aria-hidden="true" /> Download rotated PDF
              </Button>
            )}
            <Button variant="ghost" onClick={() => { setSource(null); setOutput(null) }}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Start over
            </Button>
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          {output && <Alert tone="success">Page rotation saved. The original PDF on your device is unchanged.</Alert>}
        </>
      )}
    </div>
  )
}
