import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { loadPdfLib } from './pdfLib'

type Mode = 'view' | 'edit' | 'info'

export function PdfMetaTool({ mode }: { mode: Mode }) {
  const [file, setFile] = useState<File | null>(null)
  const [meta, setMeta] = useState<Record<string, string>>({})
  const [pages, setPages] = useState<{ n: number; w: number; h: number; size: string }[]>([])
  const [editing, setEditing] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState<Blob | null>(null)

  const onFiles = async (files: File[]) => {
    setError(null)
    setOutput(null)
    try {
      const doc = await loadPdfLib(await files[0].arrayBuffer())
      setFile(files[0])
      const current = {
        title: doc.getTitle() ?? '',
        author: doc.getAuthor() ?? '',
        subject: doc.getSubject() ?? '',
        keywords: doc.getKeywords() ?? '',
        creator: doc.getCreator() ?? '',
        producer: doc.getProducer() ?? '',
      }
      setMeta({
        ...current,
        pages: String(doc.getPageCount()),
        created: formatPdfDate(doc.getCreationDate()),
        modified: formatPdfDate(doc.getModificationDate()),
        size: formatBytes(files[0].size),
        encrypted: doc.isEncrypted ? 'Yes' : 'No',
        version: `${doc.context.header}`,
      })
      setEditing(current)
      if (mode === 'info') {
        setPages(
          doc.getPages().map((page, i) => ({
            n: i + 1,
            w: Math.round(page.getSize().width),
            h: Math.round(page.getSize().height),
            size: `${(page.getSize().width / 72).toFixed(1)} × ${(page.getSize().height / 72).toFixed(1)} in`,
          })),
        )
      }
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const save = async () => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const doc = await loadPdfLib(await file.arrayBuffer())
      doc.setTitle(editing.title)
      doc.setAuthor(editing.author)
      doc.setSubject(editing.subject)
      doc.setKeywords(editing.keywords.split(',').map((k) => k.trim()).filter(Boolean))
      doc.setCreator(editing.creator || 'Pak-Tel Digital Tools')
      doc.setProducer(editing.producer || 'Pak-Tel Digital Tools')
      doc.setModificationDate(new Date())
      const bytes = await doc.save()
      setOutput(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!file) return
    setBusy(true)
    try {
      const doc = await loadPdfLib(await file.arrayBuffer())
      doc.setTitle('')
      doc.setAuthor('')
      doc.setSubject('')
      doc.setKeywords([])
      doc.setCreator('')
      doc.setProducer('')
      doc.setCreationDate(new Date())
      doc.setModificationDate(new Date())
      const bytes = await doc.save()
      setOutput(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!file) return <FileDropzone accept=".pdf,application/pdf" onFiles={onFiles} title="Select a PDF" hint="Metadata is read and rewritten locally — the file never leaves your device." />

  const rows = [
    { k: 'Title', v: meta.title },
    { k: 'Author', v: meta.author },
    { k: 'Subject', v: meta.subject },
    { k: 'Keywords', v: meta.keywords },
    { k: 'Creator', v: meta.creator },
    { k: 'Producer', v: meta.producer },
    { k: 'Pages', v: meta.pages },
    { k: 'File size', v: meta.size },
    { k: 'Created', v: meta.created },
    { k: 'Modified', v: meta.modified },
    { k: 'Encrypted', v: meta.encrypted },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{file.name}</p>
          <p className="text-xs text-slate-500">{meta.pages} pages · {meta.size}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { setFile(null); setOutput(null); setPages([]) }}>Change file</Button>
      </div>

      {mode === 'edit' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {(['title', 'author', 'subject', 'keywords', 'creator', 'producer'] as const).map((key) => (
            <Field key={key} label={key[0].toUpperCase() + key.slice(1)} htmlFor={`meta-${key}`} hint={key === 'keywords' ? 'Comma separated' : undefined}>
              <input id={`meta-${key}`} value={editing[key] ?? ''} onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} className={inputClass} />
            </Field>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <caption className="sr-only">PDF document metadata</caption>
            <tbody className="divide-y divide-slate-100 bg-white">
              {rows.map((r) => (
                <tr key={r.k}>
                  <th scope="row" className="w-2/5 px-4 py-2 text-left font-medium text-slate-600">{r.k}</th>
                  <td className="px-4 py-2 break-words text-slate-900">{r.v || <span className="text-slate-400">Not set</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {mode === 'info' && pages.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <caption className="bg-slate-50 px-4 py-2 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">Page sizes</caption>
            <thead className="bg-slate-50 text-left text-xs text-slate-500">
              <tr><th className="px-4 py-1.5">Page</th><th className="px-4 py-1.5">Points</th><th className="px-4 py-1.5">Size</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pages.map((p) => (
                <tr key={p.n}><td className="px-4 py-1.5">{p.n}</td><td className="px-4 py-1.5">{p.w} × {p.h}</td><td className="px-4 py-1.5">{p.size}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {mode === 'edit' && (
          <Button onClick={save} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Save metadata
          </Button>
        )}
        {mode === 'edit' && <Button variant="secondary" onClick={remove} disabled={busy}>Remove all metadata</Button>}
        {output && (
          <Button variant="secondary" onClick={() => downloadBlob(output, 'pak-tel-pdf-metadata.pdf')}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download PDF ({formatBytes(output.size)})
          </Button>
        )}
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {mode === 'view' && <p className="text-xs text-slate-500">Metadata can reveal author names, software and original file names. Use the PDF metadata editor to change or remove it.</p>}
    </div>
  )
}

function formatPdfDate(date: Date | undefined) {
  if (!date || Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}
