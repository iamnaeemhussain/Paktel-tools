import { useRef, useState } from 'react'
import { Copy, Check, Loader2, Download, Upload } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, formatBytes, outputFileNameSafe } from '../../lib/utils'
import { IMAGE_ACCEPT } from './imageLib'
import { ImageResult, PNG, useWorkImage } from './workbench'
import { readExif, type ExifTag } from '../../lib/exif'

/* ------------------------------------------------------------ metadata / info */
export function ImageMetaTool({ mode }: { mode: 'view' | 'remove' | 'info' }) {
  const { image, error, load, reset } = useWorkImage()
  const [tags, setTags] = useState<ExifTag[] | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)

  const analyse = async () => {
    if (!image) return
    const buffer = await image.file.arrayBuffer()
    setTags(readExif(buffer))
  }

  const strip = async () => {
    if (!image) return
    setBusy(true)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      canvas.getContext('2d')!.drawImage(image.canvas, 0, 0)
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, image.file.type === 'image/png' ? PNG : 'image/jpeg', 0.95))
      if (blob) setResult(blob)
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint="Camera metadata stays in your browser — nothing is uploaded." />

  const megapixels = ((image.width * image.height) / 1_000_000).toFixed(1)
  const aspect = (image.width / image.height).toFixed(3)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <img src={image.url} alt="" className="h-11 w-11 rounded-lg object-cover ring-1 ring-slate-200" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{image.file.name}</p>
          <p className="text-xs text-slate-500">{formatBytes(image.file.size)} · {image.file.type || 'unknown type'}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={reset}>Change image</Button>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { k: 'Width', v: `${image.width} px` },
          { k: 'Height', v: `${image.height} px` },
          { k: 'Megapixels', v: megapixels },
          { k: 'Aspect ratio', v: aspect },
        ].map((row) => (
          <div key={row.k} className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{row.k}</dt>
            <dd className="text-sm font-bold text-slate-900">{row.v}</dd>
          </div>
        ))}
      </dl>

      {mode !== 'info' && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={analyse}>Read EXIF metadata</Button>
          {mode === 'remove' && (
            <Button onClick={strip} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Remove all metadata
            </Button>
          )}
        </div>
      )}

      {tags && (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          {tags.length === 0 ? (
            <p className="bg-white p-4 text-sm text-slate-600">No EXIF data found. Many images have none — screenshots, exported web graphics and images that were already stripped.</p>
          ) : (
            <table className="w-full text-sm">
              <caption className="sr-only">EXIF metadata found in the image</caption>
              <tbody className="divide-y divide-slate-100 bg-white">
                {tags.map((t, i) => (
                  <tr key={`${t.tag}-${i}`}>
                    <th scope="row" className="w-1/2 px-4 py-2 text-left font-medium text-slate-600">{t.label}</th>
                    <td className="px-4 py-2 text-slate-900">{t.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {error && <Alert tone="error">{error}</Alert>}
      {mode === 'remove' && result && (
        <ImageResult
          blob={result}
          filename={outputFileNameSafe(image.file.name, image.file.type === 'image/png' ? 'png' : 'jpg')}
          note="The exported file is re-encoded without EXIF, so camera model, timestamps and GPS coordinates are gone."
        />
      )}
      {mode === 'view' && <p className="text-xs text-slate-500">Viewing metadata never modifies the file. Use the metadata remover to strip it.</p>}
    </div>
  )
}

/* ------------------------------------------------------------ colour picker + palette */
function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

export function ColourTool({ mode }: { mode: 'picker' | 'palette' }) {
  const { image, error, load, reset } = useWorkImage()
  const [color, setColor] = useState<{ r: number; g: number; b: number; x: number; y: number } | null>(null)
  const [palette, setPalette] = useState<{ hex: string; count: number }[]>([])
  const [count, setCount] = useState(6)
  const [copied, setCopied] = useState<string | null>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  const pick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!image || !imgRef.current) return
    const rect = imgRef.current.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * image.width)
    const y = Math.round(((e.clientY - rect.top) / rect.height) * image.height)
    const data = image.canvas.getContext('2d')!.getImageData(x, y, 1, 1).data
    setColor({ r: data[0], g: data[1], b: data[2], x, y })
  }

  const extract = () => {
    if (!image) return
    const ctx = image.canvas.getContext('2d')!
    const { data } = ctx.getImageData(0, 0, image.width, image.height)
    const buckets = new Map<number, { r: number; g: number; b: number; n: number }>()
    const step = Math.max(4, Math.floor((image.width * image.height) / 120_000))
    for (let i = 0; i < data.length; i += 4 * step) {
      if (data[i + 3] < 40) continue
      const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4)
      const entry = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 }
      entry.r += data[i]
      entry.g += data[i + 1]
      entry.b += data[i + 2]
      entry.n++
      buckets.set(key, entry)
    }
    const sorted = [...buckets.values()].sort((a, b) => b.n - a.n).slice(0, count)
    setPalette(sorted.map((b) => ({ hex: rgbToHex(Math.round(b.r / b.n), Math.round(b.g / b.n), Math.round(b.b / b.n)), count: b.n })))
  }

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(value)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      /* ignore */
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint={mode === 'picker' ? 'Click anywhere to read the exact colour.' : 'Extract the dominant colours as hex codes.'} />

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{image.file.name}</p>
          <p className="text-xs text-slate-500">{image.width} × {image.height} px</p>
        </div>
        <Button variant="ghost" size="sm" onClick={reset}>Change image</Button>
      </div>

      <div className="checker rounded-xl border border-slate-200 p-2">
        <img ref={imgRef} src={image.url} alt="Image to sample colours from" onClick={mode === 'picker' ? pick : undefined} className={`mx-auto max-h-[420px] w-auto max-w-full rounded-lg ${mode === 'picker' ? 'cursor-crosshair' : ''}`} />
      </div>

      {mode === 'picker' ? (
        color ? (
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <span className="h-14 w-14 rounded-lg border border-slate-300" style={{ background: `rgb(${color.r}, ${color.g}, ${color.b})` }} />
            <div className="space-y-1 font-mono text-sm">
              <button onClick={() => copy(rgbToHex(color.r, color.g, color.b))} className="flex items-center gap-2 text-slate-900 hover:text-blue-700">
                {rgbToHex(color.r, color.g, color.b)} {copied === rgbToHex(color.r, color.g, color.b) ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </button>
              <p className="text-slate-600">rgb({color.r}, {color.g}, {color.b})</p>
              <p className="text-slate-500">at {color.x}, {color.y} px</p>
            </div>
            <div className="ml-auto text-xs text-slate-500">Click anywhere else to sample another pixel.</div>
          </div>
        ) : (
          <Alert tone="info">Click the image to pick a colour. Values are read from the original pixels, not the scaled preview.</Alert>
        )
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <Field label={`Colours — ${count}`} htmlFor="palette-count">
              <input id="palette-count" type="range" min={3} max={12} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-48 accent-blue-600" />
            </Field>
            <Button onClick={extract}>Extract palette</Button>
          </div>
          {palette.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {palette.map((p) => (
                <button key={p.hex} onClick={() => copy(p.hex)} className="group overflow-hidden rounded-xl border border-slate-200 text-left">
                  <span className="block h-16 w-full" style={{ background: p.hex }} />
                  <span className="flex items-center justify-between px-2 py-1.5 font-mono text-xs text-slate-600">
                    {p.hex}
                    {copied === p.hex ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3 opacity-0 group-hover:opacity-100" />}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}

/* ------------------------------------------------------------ base64 both ways */
export function ImageToBase64Tool() {
  const [data, setData] = useState<{ name: string; size: number; dataUrl: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  const load = (files: File[]) => {
    const file = files[0]
    if (file.size > 4_000_000) {
      setError('This file is larger than 4 MB. Base64 inflates size by roughly a third, so very large images make unusable data URIs.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setData({ name: file.name, size: file.size, dataUrl: String(reader.result) })
    reader.onerror = () => setError('The file could not be read.')
    reader.readAsDataURL(file)
    setError(null)
  }

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      /* ignore */
    }
  }

  const snippets = data
    ? [
        { label: 'Raw data URI', value: data.dataUrl },
        { label: 'HTML <img> tag', value: `<img src="${data.dataUrl.slice(0, 40)}…" alt="${data.name}" />` },
        { label: 'CSS background', value: `background-image: url("${data.dataUrl.slice(0, 40)}…");` },
      ]
    : []

  return (
    <div className="space-y-4">
      {!data ? (
        <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint="Converts to a base64 data URI (max 4 MB)." />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <img src={data.dataUrl} alt="" className="h-11 w-11 rounded-lg object-cover ring-1 ring-slate-200" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{data.name}</p>
              <p className="text-xs text-slate-500">
                {formatBytes(data.size)} → {formatBytes(data.dataUrl.length)} as base64
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setData(null)}>Clear</Button>
          </div>
          <label htmlFor="b64-out" className="text-sm font-medium text-slate-700">Data URI</label>
          <textarea id="b64-out" readOnly value={data.dataUrl} rows={6} className="scroll-slim w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-700" />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => copy(data.dataUrl, 'raw')}>
              {copied === 'raw' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />} Copy data URI
            </Button>
            <Button variant="secondary" onClick={() => downloadBlob(new Blob([data.dataUrl], { type: 'text/plain' }), outputFileNameSafe(data.name, 'txt'))}>
              <Download className="h-4 w-4" aria-hidden="true" /> Download as .txt
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {snippets.slice(1).map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
                <code className="mt-1 block truncate text-xs text-slate-600">{s.value}</code>
              </div>
            ))}
          </div>
        </>
      )}
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}

export function Base64ToImageTool() {
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [image, setImage] = useState<{ url: string; w: number; h: number } | null>(null)

  const decode = (value: string) => {
    setError(null)
    setImage(null)
    const trimmed = value.trim()
    if (!trimmed) return
    const src = trimmed.startsWith('data:') ? trimmed : `data:image/png;base64,${trimmed.replace(/\s+/g, '')}`
    const img = new Image()
    img.onload = () => setImage({ url: src, w: img.naturalWidth, h: img.naturalHeight })
    img.onerror = () => setError('That does not look like a valid image data URI or base64 string.')
    img.src = src
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="b64-in" className="text-sm font-medium text-slate-700">Paste a base64 string or data URI</label>
        <textarea
          id="b64-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={7}
          placeholder="data:image/png;base64,iVBORw0KGgo…"
          className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => decode(input)} disabled={!input.trim()}>Decode image</Button>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          <Upload className="h-4 w-4" aria-hidden="true" /> Load .txt file
          <input
            type="file"
            accept=".txt,text/plain"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const text = await file.text()
              setInput(text)
              decode(text)
            }}
          />
        </label>
        <Button variant="ghost" onClick={() => { setInput(''); setImage(null); setError(null) }}>Clear</Button>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {image && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <img src={image.url} alt="Decoded from base64" className="checker mx-auto max-h-[360px] rounded-lg" />
          <p className="text-center text-xs text-slate-500">{image.w} × {image.h} px</p>
          <div className="text-center">
            <a href={image.url} download="decoded-image.png" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              <Download className="h-4 w-4" aria-hidden="true" /> Download image
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ comparison */
export function ImageCompareTool() {
  const [a, setA] = useState<string | null>(null)
  const [b, setB] = useState<string | null>(null)
  const [pos, setPos] = useState(50)
  const [sizes, setSizes] = useState<{ a: string; b: string }>({ a: '', b: '' })

  const load = (which: 'a' | 'b') => async (files: File[]) => {
    const url = URL.createObjectURL(files[0])
    const dims = await new Promise<string>((resolve) => {
      const img = new Image()
      img.onload = () => resolve(`${img.naturalWidth} × ${img.naturalHeight} px · ${formatBytes(files[0].size)}`)
      img.src = url
    })
    if (which === 'a') {
      setA(url)
      setSizes((s) => ({ ...s, a: dims }))
    } else {
      setB(url)
      setSizes((s) => ({ ...s, b: dims }))
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Image A</p>
          {a ? (
            <div className="space-y-1">
              <img src={a} alt="Image A" className="h-32 w-full rounded-lg border border-slate-200 object-cover" />
              <p className="text-xs text-slate-500">{sizes.a}</p>
            </div>
          ) : (
            <FileDropzone accept={IMAGE_ACCEPT} onFiles={load('a')} title="Select image A" />
          )}
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Image B</p>
          {b ? (
            <div className="space-y-1">
              <img src={b} alt="Image B" className="h-32 w-full rounded-lg border border-slate-200 object-cover" />
              <p className="text-xs text-slate-500">{sizes.b}</p>
            </div>
          ) : (
            <FileDropzone accept={IMAGE_ACCEPT} onFiles={load('b')} title="Select image B" />
          )}
        </div>
      </div>

      {a && b && (
        <>
          <div className="relative select-none overflow-hidden rounded-xl border border-slate-200">
            <img src={a} alt="Image A" className="block max-h-[460px] w-full object-contain" />
            <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
              <img src={b} alt="Image B" className="block h-full w-full object-contain" style={{ objectPosition: 'left' }} />
            </div>
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.4)]" style={{ left: `${pos}%` }} />
          </div>
          <Field label={`Split — ${pos}%`} htmlFor="cmp-pos">
            <input id="cmp-pos" type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="w-full accent-blue-600" />
          </Field>
          <p className="text-xs text-slate-500">Both images are drawn at the same width; differences in aspect ratio are visible immediately.</p>
        </>
      )}
      {!a && !b && <Alert tone="info">Add two images to compare them with a draggable split view.</Alert>}
    </div>
  )
}
