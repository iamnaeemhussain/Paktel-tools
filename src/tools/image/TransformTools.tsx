import { useMemo, useState } from 'react'
import { Crop, Loader2, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, Scissors } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { clamp, errorMessage, formatBytes, outputFileNameSafe } from '../../lib/utils'
import { IMAGE_ACCEPT } from './imageLib'
import { ImageResult, PNG, JPEG, renderCanvas, useWorkImage, type WorkImage } from './workbench'

function Preview({ image, style, children }: { image: WorkImage; style?: React.CSSProperties; children?: React.ReactNode }) {
  return (
    <div className="checker relative overflow-hidden rounded-xl border border-sand-200 bg-sand-50 p-2">
      <div className="relative mx-auto w-fit max-w-full" style={style}>
        <img src={image.url} alt="Your image" className="max-h-[420px] w-auto max-w-full rounded-lg" />
        {children}
      </div>
    </div>
  )
}

function FileBar({ image, onReset }: { image: WorkImage; onReset: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
      <img src={image.url} alt="" className="h-11 w-11 rounded-lg object-cover ring-1 ring-sand-300" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink-900">{image.file.name}</p>
        <p className="text-xs text-slate-500">
          {image.width} × {image.height} px · {formatBytes(image.file.size)}
        </p>
      </div>
      <Button variant="ghost" size="sm" onClick={onReset}>
        Change image
      </Button>
    </div>
  )
}

/* ---------------------------------------------------------------- rotate / flip */
export function RotateFlipTool({ mode }: { mode: 'rotate' | 'flip' }) {
  const { image, error, load, reset } = useWorkImage()
  const [rotation, setRotation] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)

  const apply = async () => {
    if (!image) return
    setBusy(true)
    setResult(null)
    try {
      const quarter = Math.abs(rotation % 180) === 90
      const w = quarter ? image.height : image.width
      const h = quarter ? image.width : image.height
      const blob = await renderCanvas(image.canvas, w, h, (ctx) => {
        ctx.translate(w / 2, h / 2)
        ctx.rotate((rotation * Math.PI) / 180)
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
        ctx.drawImage(image.canvas, -image.width / 2, -image.height / 2)
      })
      setResult(blob)
    } catch (err) {
      // surfaced through the shared alert below
      setResult(null)
      alert(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint={mode === 'rotate' ? 'Rotate by 90°, 180° or 270°.' : 'Mirror horizontally or vertically.'} />

  return (
    <div className="space-y-4">
      <FileBar image={image} onReset={reset} />
      <Preview image={image} style={{ transform: `rotate(${rotation}deg) scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})` }} />
      <div className="flex flex-wrap items-center gap-2">
        {mode === 'rotate' ? (
          <>
            <Button variant="secondary" onClick={() => setRotation((r) => (r + 270) % 360)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> 90° anticlockwise
            </Button>
            <Button variant="secondary" onClick={() => setRotation((r) => (r + 90) % 360)}>
              <RotateCw className="h-4 w-4" aria-hidden="true" /> 90° clockwise
            </Button>
            <Button variant="ghost" onClick={() => setRotation(180)}>180°</Button>
            <Button variant="ghost" onClick={() => setRotation(0)}>Reset</Button>
            <span className="text-sm text-slate-500">Rotation: {rotation}°</span>
          </>
        ) : (
          <>
            <Button variant={flipH ? 'primary' : 'secondary'} onClick={() => setFlipH((v) => !v)} aria-pressed={flipH}>
              <FlipHorizontal className="h-4 w-4" aria-hidden="true" /> Flip horizontal
            </Button>
            <Button variant={flipV ? 'primary' : 'secondary'} onClick={() => setFlipV((v) => !v)} aria-pressed={flipV}>
              <FlipVertical className="h-4 w-4" aria-hidden="true" /> Flip vertical
            </Button>
          </>
        )}
      </div>
      <Button onClick={apply} disabled={busy || (rotation === 0 && !flipH && !flipV)}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? 'Applying…' : 'Apply and download'}
      </Button>
      {error && <Alert tone="error">{error}</Alert>}
      <ImageResult blob={result} filename={outputFileNameSafe(image.file.name, 'png')} />
    </div>
  )
}

/* ---------------------------------------------------------------- resize by percentage */
export function PercentResizeTool() {
  const { image, load, reset } = useWorkImage()
  const [percent, setPercent] = useState(50)
  const [format, setFormat] = useState<'png' | 'jpg' | 'webp'>('png')
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dims = image ? { w: Math.max(1, Math.round((image.width * percent) / 100)), h: Math.max(1, Math.round((image.height * percent) / 100)) } : null

  const apply = async () => {
    if (!image || !dims) return
    setBusy(true)
    setError(null)
    try {
      const mime = format === 'jpg' ? JPEG : format === 'webp' ? 'image/webp' : PNG
      const blob = await renderCanvas(image.canvas, dims.w, dims.h, (ctx) => {
        if (format === 'jpg') {
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, dims.w, dims.h)
        }
        ctx.drawImage(image.canvas, 0, 0, dims.w, dims.h)
      }, mime, 0.92)
      setResult(blob)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint="Scale by percentage — 50% halves each side, a quarter of the pixels." />

  return (
    <div className="space-y-4">
      <FileBar image={image} onReset={reset} />
      <Preview image={image} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={`Scale — ${percent}%`} htmlFor="pct-slider" hint={dims ? `Output: ${dims.w} × ${dims.h} px` : undefined}>
          <input id="pct-slider" type="range" min={5} max={200} value={percent} onChange={(e) => setPercent(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label="Exact percentage" htmlFor="pct-input">
          <input id="pct-input" type="number" min={1} max={400} value={percent} onChange={(e) => setPercent(clamp(Number(e.target.value), 1, 400))} className={inputClass} />
        </Field>
        <Field label="Output format" htmlFor="pct-format">
          <select id="pct-format" value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className={inputClass}>
            <option value="png">PNG (lossless)</option>
            <option value="jpg">JPG (smaller)</option>
            <option value="webp">WebP (smallest)</option>
          </select>
        </Field>
      </div>
      <div className="flex flex-wrap gap-2">
        {[25, 50, 75].map((p) => (
          <button key={p} onClick={() => setPercent(p)} className="rounded-lg border border-sand-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:border-sand-300 hover:text-ink-800">
            {p}%
          </button>
        ))}
        <Button onClick={apply} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Resize to {percent}%
        </Button>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <ImageResult blob={result} filename={outputFileNameSafe(image.file.name, format)} />
    </div>
  )
}

/* ---------------------------------------------------------------- border / rounded corners */
export function BorderTool({ rounded }: { rounded?: boolean }) {
  const { image, load, reset } = useWorkImage()
  const [width, setWidth] = useState(rounded ? 0 : 24)
  const [radius, setRadius] = useState(rounded ? 48 : 0)
  const [color, setColor] = useState(rounded ? '#ffffff' : '#2563eb')
  const [transparent, setTransparent] = useState(!!rounded)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)

  const apply = async () => {
    if (!image) return
    setBusy(true)
    try {
      const outW = image.width + width * 2
      const outH = image.height + width * 2
      const blob = await renderCanvas(image.canvas, outW, outH, (ctx) => {
        if (!transparent) {
          ctx.fillStyle = color
          ctx.fillRect(0, 0, outW, outH)
        }
        if (radius > 0) {
          ctx.save()
          const r = Math.min(radius, image.width / 2, image.height / 2)
          ctx.beginPath()
          ctx.moveTo(width + r, width)
          ctx.arcTo(width + image.width, width, width + image.width, width + image.height, r)
          ctx.arcTo(width + image.width, width + image.height, width, width + image.height, r)
          ctx.arcTo(width, width + image.height, width, width, r)
          ctx.arcTo(width, width, width + image.width, width, r)
          ctx.closePath()
          ctx.clip()
        }
        if (width > 0 && !transparent) {
          ctx.fillStyle = color
          ctx.fillRect(width, width, image.width, image.height)
        }
        ctx.drawImage(image.canvas, width, width)
        ctx.restore()
      }, 'image/png')
      setResult(blob)
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint={rounded ? 'Round the corners with any radius.' : 'Add a solid border frame around your image.'} />

  return (
    <div className="space-y-4">
      <FileBar image={image} onReset={reset} />
      <Preview image={image} style={{ padding: width, background: transparent ? 'transparent' : color, borderRadius: radius }} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={rounded ? `Corner radius — ${radius} px` : `Border width — ${width} px`} htmlFor="bd-width">
          <input
            id="bd-width"
            type="range"
            min={0}
            max={rounded ? 300 : 120}
            value={rounded ? radius : width}
            onChange={(e) => (rounded ? setRadius(Number(e.target.value)) : setWidth(Number(e.target.value)))}
            className="w-full accent-[var(--color-gold-600)]"
          />
        </Field>
        <Field label="Colour" htmlFor="bd-color">
          <input id="bd-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-16 cursor-pointer rounded-lg border border-sand-300" />
        </Field>
        <Field label="Background" htmlFor="bd-transparent">
          <label className="flex h-10 items-center gap-2 text-sm text-slate-700">
            <input id="bd-transparent" type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} className="h-4 w-4" />
            Transparent (PNG)
          </label>
        </Field>
      </div>
      <Button onClick={apply} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Apply
      </Button>
      <ImageResult blob={result} filename={outputFileNameSafe(image.file.name, 'png')} />
    </div>
  )
}

/* ---------------------------------------------------------------- split into grid */
export function SplitImageTool() {
  const { image, load, reset } = useWorkImage()
  const [cols, setCols] = useState(2)
  const [rows, setRows] = useState(2)
  const [tiles, setTiles] = useState<{ blob: Blob; name: string }[]>([])
  const [busy, setBusy] = useState(false)

  const parts = useMemo(() => rows * cols, [rows, cols])

  const split = async () => {
    if (!image) return
    setBusy(true)
    setTiles([])
    const out: { blob: Blob; name: string }[] = []
    const tileW = Math.floor(image.width / cols)
    const tileH = Math.floor(image.height / rows)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const blob = await renderCanvas(image.canvas, tileW, tileH, (ctx) => {
          ctx.drawImage(image.canvas, c * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH)
        }, PNG)
        out.push({ blob, name: `${outputFileNameSafe(image.file.name, 'png').replace(/\.png$/, '')}-r${r + 1}c${c + 1}.png` })
      }
    }
    setTiles(out)
    setBusy(false)
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image to split" hint="Cut an image into a grid for carousels, Instagram tiles or game sprites." />

  return (
    <div className="space-y-4">
      <FileBar image={image} onReset={reset} />
      <Preview image={image} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={`Columns — ${cols}`} htmlFor="split-cols">
          <input id="split-cols" type="range" min={1} max={10} value={cols} onChange={(e) => setCols(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label={`Rows — ${rows}`} htmlFor="split-rows">
          <input id="split-rows" type="range" min={1} max={10} value={rows} onChange={(e) => setRows(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <div className="flex items-end pb-1 text-sm text-slate-600">
          {parts} tiles of {Math.floor(image.width / cols)} × {Math.floor(image.height / rows)} px
        </div>
      </div>
      <Button onClick={split} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Scissors className="h-4 w-4" aria-hidden="true" />}
        {busy ? 'Splitting…' : 'Split image'}
      </Button>
      <ResultTiles items={tiles} />
    </div>
  )
}

function ResultTiles({ items }: { items: { blob: Blob; name: string }[] }) {
  const [busy, setBusy] = useState(false)
  if (!items.length) return null
  const zip = async () => {
    setBusy(true)
    try {
      const JSZip = (await import('jszip')).default
      const archive = new JSZip()
      items.forEach((i) => archive.file(i.name, i.blob))
      downloadBlobSimple(await archive.generateAsync({ type: 'blob' }), 'pak-tel-image-tiles.zip')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink-900">{items.length} tiles</p>
        <Button size="sm" variant="secondary" onClick={zip} disabled={busy}>Download ZIP</Button>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {items.map((i) => (
          <img key={i.name} src={URL.createObjectURL(i.blob)} alt={i.name} className="aspect-square w-full rounded-md border border-sand-200 object-cover" />
        ))}
      </div>
    </div>
  )
}

function downloadBlobSimple(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/* ---------------------------------------------------------------- crop */
const RATIOS: { label: string; value: number | null }[] = [
  { label: 'Free', value: null },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:4', value: 3 / 4 },
  { label: '16:9', value: 16 / 9 },
  { label: '9:16', value: 9 / 16 },
]

export function CropTool() {
  const { image, load, reset } = useWorkImage()
  const [rect, setRect] = useState({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 })
  const [ratio, setRatio] = useState<number | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const dragRef = useState<{ mode: string; startX: number; startY: number; rect: typeof rect } | null>(null)
  const [drag, setDrag] = dragRef

  const onPointerDown = (mode: string) => (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    setDrag({ mode, startX: e.clientX, startY: e.clientY, rect })
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag || !image) return
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const dx = (e.clientX - drag.startX) / box.width
    const dy = (e.clientY - drag.startY) / box.height
    let { x, y, w, h } = drag.rect
    const min = 0.05
    if (drag.mode === 'move') {
      x = clamp(x + dx, 0, 1 - w)
      y = clamp(y + dy, 0, 1 - h)
    } else {
      if (drag.mode.includes('e')) w = clamp(w + dx, min, 1 - x)
      if (drag.mode.includes('s')) h = clamp(h + dy, min, 1 - y)
      if (drag.mode.includes('w')) {
        const nx = clamp(x + dx, 0, x + w - min)
        w = w + (x - nx)
        x = nx
      }
      if (drag.mode.includes('n')) {
        const ny = clamp(y + dy, 0, y + h - min)
        h = h + (y - ny)
        y = ny
      }
      if (ratio) {
        const pxW = w * image.width
        h = clamp((pxW / ratio) / image.height, min, 1 - y)
      }
    }
    setDrag({ ...drag, startX: e.clientX, startY: e.clientY, rect: { x, y, w, h } })
    setRect({ x, y, w, h })
    setResult(null)
  }

  const apply = async () => {
    if (!image) return
    setBusy(true)
    try {
      const sx = Math.round(rect.x * image.width)
      const sy = Math.round(rect.y * image.height)
      const sw = Math.round(rect.w * image.width)
      const sh = Math.round(rect.h * image.height)
      const blob = await renderCanvas(image.canvas, sw, sh, (ctx) => {
        ctx.drawImage(image.canvas, sx, sy, sw, sh, 0, 0, sw, sh)
      }, PNG)
      setResult(blob)
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image to crop" hint="Drag the frame or its corners to choose the crop area." />

  return (
    <div className="space-y-4">
      <FileBar image={image} onReset={reset} />
      <div
        className="checker relative mx-auto w-fit max-w-full select-none overflow-hidden rounded-xl border border-sand-200 p-1"
        onPointerMove={onPointerMove}
        onPointerUp={() => setDrag(null)}
      >
        <div className="relative">
          <img src={image.url} alt="Image to crop" className="max-h-[440px] w-auto max-w-full rounded-lg" draggable={false} />
          <div className="pointer-events-none absolute inset-0 bg-slate-950/40" />
          <div
            className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(2,6,23,0.45)]"
            style={{ left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%` }}
            onPointerDown={onPointerDown('move')}
            role="presentation"
          >
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-60">
              {Array.from({ length: 9 }).map((_, i) => (
                <span key={i} className="border border-white/40" />
              ))}
            </div>
            {['nw', 'ne', 'sw', 'se'].map((corner) => (
              <span
                key={corner}
                onPointerDown={onPointerDown(corner)}
                className="absolute h-3.5 w-3.5 rounded-sm border border-slate-500 bg-white"
                style={{
                  left: corner.includes('w') ? -7 : 'auto',
                  right: corner.includes('e') ? -7 : 'auto',
                  top: corner.includes('n') ? -7 : 'auto',
                  bottom: corner.includes('s') ? -7 : 'auto',
                  cursor: `${corner}-resize`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-500">Aspect:</span>
        {RATIOS.map((r) => (
          <button
            key={r.label}
            onClick={() => {
              setRatio(r.value)
              if (r.value && image) {
                const w = Math.min(1, 0.8)
                const h = clamp((w * image.width) / r.value / image.height, 0.1, 1)
                setRect({ x: 0.1, y: 0.1, w, h })
              }
            }}
            aria-pressed={ratio === r.value}
            className={`rounded-lg border px-2.5 py-1.5 text-sm font-medium ${
              ratio === r.value ? 'border-gold-600 bg-gold-50 text-ink-800' : 'border-sand-200 bg-white text-slate-600 hover:border-gold-400'
            }`}
          >
            {r.label}
          </button>
        ))}
        <span className="ml-auto text-sm text-slate-500">
          {Math.round(rect.w * image.width)} × {Math.round(rect.h * image.height)} px
        </span>
      </div>

      <Button onClick={apply} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Crop className="h-4 w-4" aria-hidden="true" />} Crop image
      </Button>
      <ImageResult blob={result} filename={outputFileNameSafe(image.file.name, 'png')} />
    </div>
  )
}
