import { useRef, useState } from 'react'
import type JSZipType from 'jszip'
import { Download, FileArchive, FolderOpen, Loader2, Trash2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'

export function ZipCreatorTool() {
  const [files, setFiles] = useState<File[]>([])
  const [level, setLevel] = useState(6)
  const [name, setName] = useState('pak-tel-archive')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const folderInput = useRef<HTMLInputElement>(null)

  const add = (incoming: File[]) => {
    setError(null)
    setResult(null)
    setFiles((prev) => {
      const seen = new Set(prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`))
      return [...prev, ...incoming.filter((f) => !seen.has(`${f.name}-${f.size}-${f.lastModified}`))]
    })
  }

  const build = async () => {
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const JSZip = (await import('jszip')).default
      const zip = new JSZip()
      const used = new Map<string, number>()
      for (const file of files) {
        const path = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name
        const count = used.get(path) ?? 0
        used.set(path, count + 1)
        const finalPath = count ? path.replace(/(\.[^.]+)?$/, `-${count}$1`) : path
        zip.file(finalPath, file)
      }
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level },
      })
      setResult(blob)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const total = files.reduce((sum, f) => sum + f.size, 0)

  return (
    <div className="space-y-4">
      <FileDropzone accept="*/*" multiple onFiles={add} title="Add files to compress" hint="Any file type. Folder upload is supported in Chrome and Edge." />

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => folderInput.current?.click()}>
          <FolderOpen className="h-4 w-4" aria-hidden="true" /> Add a whole folder
        </Button>
        <input
          ref={folderInput}
          type="file"
          webkitdirectory=""
          multiple
          className="sr-only"
          onChange={(e) => add(Array.from(e.target.files ?? []))}
        />
        {files.length > 0 && <Button variant="ghost" onClick={() => { setFiles([]); setResult(null) }}>Clear all</Button>}
      </div>

      {files.length > 0 && (
        <ul className="max-h-72 divide-y divide-sand-200 overflow-auto rounded-xl border border-sand-200 bg-white">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex items-center gap-3 p-2.5">
              <FileArchive className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{(file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name}</span>
              <span className="text-xs text-slate-500">{formatBytes(file.size)}</span>
              <button onClick={() => setFiles(files.filter((_, idx) => idx !== i))} aria-label={`Remove ${file.name}`} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Archive name" htmlFor="zip-name">
          <input id="zip-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </Field>
        <Field label={`Compression level — ${level}`} htmlFor="zip-level" hint="Higher levels make smaller files but take longer. Media files are already compressed and will barely shrink.">
          <input id="zip-level" type="range" min={1} max={9} value={level} onChange={(e) => setLevel(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={build} disabled={busy || !files.length}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <FileArchive className="h-4 w-4" aria-hidden="true" />} {busy ? 'Compressing…' : 'Create ZIP'}
        </Button>
        {files.length > 0 && <span className="text-sm text-slate-500">{files.length} file{files.length === 1 ? '' : 's'} · {formatBytes(total)} before compression</span>}
        {result && (
          <Button variant="secondary" onClick={() => downloadBlob(result, `${name || 'archive'}.zip`)}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download ZIP ({formatBytes(result.size)})
          </Button>
        )}
      </div>

      {error && <Alert tone="error">{error}</Alert>}
      {result && total > 0 && (
        <Alert tone="success">
          ZIP created: {formatBytes(result.size)} from {formatBytes(total)} ({Math.max(0, Math.round((1 - result.size / total) * 100))}% smaller).
        </Alert>
      )}
      <p className="text-xs text-slate-500">Files are zipped with JSZip in this tab. Nothing is uploaded and file names never leave your device.</p>
    </div>
  )
}

type Entry = { name: string; size: number; dir: boolean; blob: () => Promise<Blob> }

export function UnzipTool() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [archiveName, setArchiveName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [zip, setZip] = useState<JSZipType | null>(null)

  const open = async (files: File[]) => {
    setBusy(true)
    setError(null)
    setEntries([])
    try {
      const JSZip = (await import('jszip')).default
      const loaded = await JSZip.loadAsync(files[0])
      setZip(loaded)
      setArchiveName(files[0].name)
      const list: Entry[] = []
      loaded.forEach((path, file) => {
        list.push({ name: path, size: (file as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0, dir: file.dir, blob: () => file.async('blob') })
      })
      setEntries(list.sort((a, b) => a.name.localeCompare(b.name)))
    } catch (err) {
      setError(/encrypted|password/i.test(String(err)) ? 'This ZIP is password protected. Encrypted archives are not supported.' : errorMessage(err))
      setZip(null)
    } finally {
      setBusy(false)
    }
  }

  const downloadAll = async () => {
    if (!zip) return
    setBusy(true)
    try {
      const JSZip = (await import('jszip')).default
      const out = new JSZip()
      const files = entries.filter((e) => !e.dir)
      for (const entry of files) {
        out.file(entry.name, await entry.blob())
      }
      downloadBlob(await out.generateAsync({ type: 'blob', compression: 'STORE' }), 'pak-tel-extracted.zip')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!entries.length && !busy && !error) {
    return <FileDropzone accept=".zip,application/zip,application/x-zip-compressed" onFiles={open} title="Select a ZIP file" hint="Inspect the contents, then download individual files or all of them. Passwords are not supported." />
  }

  const totalSize = entries.reduce((sum, e) => sum + e.size, 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-amber-50 text-xs font-bold text-amber-700">ZIP</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{archiveName || 'Archive'}</p>
          <p className="text-xs text-slate-500">{entries.filter((e) => !e.dir).length} files · {formatBytes(totalSize)} uncompressed</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { setEntries([]); setZip(null); setArchiveName(''); setError(null) }}>Open another</Button>
      </div>

      {busy && <Alert tone="info">Reading archive…</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      {entries.length > 0 && (
        <>
          <ul className="max-h-80 divide-y divide-sand-200 overflow-auto rounded-xl border border-sand-200 bg-white">
            {entries.map((entry) => (
              <li key={entry.name} className="flex items-center gap-3 p-2.5">
                <FileArchive className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{entry.name}</span>
                <span className="text-xs text-slate-500">{entry.dir ? 'folder' : formatBytes(entry.size)}</span>
                {!entry.dir && (
                  <button
                    onClick={async () => downloadBlob(await entry.blob(), entry.name.split('/').pop() ?? 'file')}
                    className="rounded p-1 text-ink-800 hover:bg-gold-50"
                    aria-label={`Download ${entry.name}`}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <Button onClick={downloadAll} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />} Download all files as a new ZIP
          </Button>
        </>
      )}
      <p className="text-xs text-slate-500">Nested folders, UTF-8 file names and large archives up to your device’s memory limit are supported. Encrypted ZIPs are not.</p>
    </div>
  )
}
