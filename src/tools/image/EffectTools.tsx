import { useRef, useState } from 'react'
import { Droplets, Loader2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { clamp, errorMessage, outputFileNameSafe } from '../../lib/utils'
import { IMAGE_ACCEPT } from './imageLib'
import { ImageResult, PNG, renderCanvas, useWorkImage } from './workbench'

function Bar({ name, size, url, reset }: { name: string; size: string; url: string; reset: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
      <img src={url} alt="" className="h-11 w-11 rounded-lg object-cover ring-1 ring-sand-300" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink-900">{name}</p>
        <p className="text-xs text-slate-500">{size}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={reset}>Change image</Button>
    </div>
  )
}

const PRESETS: { id: string; label: string; filter: string }[] = [
  { id: 'none', label: 'Original', filter: 'none' },
  { id: 'vivid', label: 'Vivid', filter: 'saturate(1.4) contrast(1.08)' },
  { id: 'warm', label: 'Warm', filter: 'sepia(0.25) saturate(1.2)' },
  { id: 'cool', label: 'Cool', filter: 'hue-rotate(-12deg) saturate(1.1)' },
  { id: 'mono', label: 'Mono', filter: 'grayscale(1) contrast(1.1)' },
  { id: 'fade', label: 'Fade', filter: 'saturate(0.8) contrast(0.9) brightness(1.05)' },
  { id: 'dramatic', label: 'Dramatic', filter: 'contrast(1.35) saturate(0.9) brightness(0.95)' },
  { id: 'retro', label: 'Retro', filter: 'sepia(0.5) contrast(1.1) brightness(1.05)' },
]

export function ImageFilterTool({ mode }: { mode: 'blur' | 'pixelate' | 'grayscale' | 'brightness' | 'contrast' | 'saturation' | 'presets' }) {
  const { image, load, reset } = useWorkImage()
  const [amount, setAmount] = useState(mode === 'blur' ? 6 : mode === 'pixelate' ? 12 : 50)
  const [preset, setPreset] = useState('vivid')
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const filterValue = (() => {
    switch (mode) {
      case 'blur':
        return `blur(${amount}px)`
      case 'grayscale':
        return `grayscale(${amount / 100})`
      case 'brightness':
        return `brightness(${0.3 + (amount / 100) * 1.4})`
      case 'contrast':
        return `contrast(${0.3 + (amount / 100) * 1.4})`
      case 'saturation':
        return `saturate(${amount / 50})`
      case 'presets':
        return PRESETS.find((p) => p.id === preset)?.filter ?? 'none'
      default:
        return 'none'
    }
  })()

  const apply = async () => {
    if (!image) return
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      if (mode === 'pixelate') {
        const scale = clamp(Math.round(amount), 2, 80)
        const small = document.createElement('canvas')
        small.width = Math.max(1, Math.round(image.width / scale))
        small.height = Math.max(1, Math.round(image.height / scale))
        const sctx = small.getContext('2d')!
        sctx.imageSmoothingEnabled = false
        sctx.drawImage(image.canvas, 0, 0, small.width, small.height)
        const blob = await renderCanvas(image.canvas, image.width, image.height, (ctx) => {
          ctx.imageSmoothingEnabled = false
          ctx.drawImage(small, 0, 0, image.width, image.height)
        }, PNG)
        setResult(blob)
      } else {
        const blob = await renderCanvas(image.canvas, image.width, image.height, (ctx) => {
          ctx.filter = filterValue
          ctx.drawImage(image.canvas, 0, 0)
          ctx.filter = 'none'
        }, PNG)
        setResult(blob)
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint="All effects are applied on your device and exported as PNG or JPG." />

  const previewStyle = mode === 'pixelate' ? { filter: 'none' } : { filter: filterValue }

  return (
    <div className="space-y-4">
      <Bar name={image.file.name} size={`${image.width} × ${image.height} px`} url={image.url} reset={reset} />
      <div className="checker overflow-hidden rounded-xl border border-sand-200 p-2">
        <img
          src={image.url}
          alt="Effect preview"
          className="mx-auto max-h-[420px] w-auto max-w-full rounded-lg"
          style={{ ...previewStyle, imageRendering: mode === 'pixelate' ? 'pixelated' : undefined }}
        />
      </div>
      {mode === 'presets' ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPreset(p.id)}
              aria-pressed={preset === p.id}
              className={`rounded-xl border p-2 text-left ${preset === p.id ? 'border-gold-600 bg-gold-50' : 'border-sand-200 bg-white hover:border-gold-400'}`}
            >
              <img src={image.url} alt="" className="h-20 w-full rounded-md object-cover" style={{ filter: p.filter }} />
              <span className="mt-1 block text-xs font-medium text-slate-700">{p.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <Field
          label={`${mode === 'pixelate' ? 'Pixel size' : 'Strength'} — ${amount}${mode === 'blur' ? ' px' : ''}`}
          htmlFor="filter-amount"
        >
          <input id="filter-amount" type="range" min={0} max={mode === 'pixelate' ? 60 : 100} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
      )}
      <Button onClick={apply} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? 'Rendering…' : 'Apply effect'}
      </Button>
      {error && <Alert tone="error">{error}</Alert>}
      <ImageResult blob={result} filename={outputFileNameSafe(image.file.name, 'png')} />
    </div>
  )
}

export function WatermarkTool() {
  const { image, load, reset } = useWorkImage()
  const [text, setText] = useState('© pak-tel.com')
  const [size, setSize] = useState(5)
  const [opacity, setOpacity] = useState(45)
  const [color, setColor] = useState('#ffffff')
  const [position, setPosition] = useState('bottom-right')
  const [tile, setTile] = useState(false)
  const [logo, setLogo] = useState<HTMLImageElement | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const logoInput = useRef<HTMLInputElement>(null)

  const apply = async () => {
    if (!image) return
    setBusy(true)
    try {
      const blob = await renderCanvas(image.canvas, image.width, image.height, (ctx) => {
        ctx.globalAlpha = opacity / 100
        const fontPx = Math.max(12, Math.round((size / 100) * image.width))
        if (tile) {
          ctx.save()
          ctx.font = `600 ${fontPx}px system-ui, sans-serif`
          ctx.fillStyle = color
          ctx.translate(image.width / 2, image.height / 2)
          ctx.rotate(-Math.PI / 6)
          const stepX = ctx.measureText(text).width + fontPx * 2
          for (let y = -image.height; y < image.height; y += fontPx * 2.4) {
            for (let x = -image.width; x < image.width; x += stepX) {
              ctx.fillText(text, x, y)
            }
          }
          ctx.restore()
        } else if (logo) {
          const scale = Math.min(1, (image.width * 0.25) / logo.width)
          const w = logo.width * scale
          const h = logo.height * scale
          const pad = image.width * 0.03
          const { x, y } = anchor(position, image.width, image.height, w, h, pad)
          ctx.drawImage(logo, x, y, w, h)
        } else {
          ctx.font = `600 ${fontPx}px system-ui, sans-serif`
          ctx.fillStyle = color
          ctx.shadowColor = 'rgba(0,0,0,0.45)'
          ctx.shadowBlur = fontPx / 5
          const metrics = ctx.measureText(text)
          const pad = image.width * 0.03
          const { x, y } = anchor(position, image.width, image.height, metrics.width, fontPx, pad)
          ctx.textBaseline = 'top'
          ctx.fillText(text, x, y)
        }
      }, image.file.type === 'image/jpeg' ? 'image/jpeg' : PNG, 0.92)
      setResult(blob)
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint="Add a text or logo watermark. Nothing is uploaded." />

  return (
    <div className="space-y-4">
      <Bar name={image.file.name} size={`${image.width} × ${image.height} px`} url={image.url} reset={reset} />
      <img src={image.url} alt="Watermark target" className="mx-auto max-h-[360px] w-auto max-w-full rounded-xl border border-sand-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Watermark text" htmlFor="wm-text">
          <input id="wm-text" value={text} onChange={(e) => setText(e.target.value)} className={inputClass} />
        </Field>
        <Field label={`Size — ${size}% of width`} htmlFor="wm-size">
          <input id="wm-size" type="range" min={2} max={20} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label={`Opacity — ${opacity}%`} htmlFor="wm-opacity">
          <input id="wm-opacity" type="range" min={5} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label="Colour" htmlFor="wm-color">
          <input id="wm-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-16 cursor-pointer rounded-lg border border-sand-300" />
        </Field>
        <Field label="Position" htmlFor="wm-pos">
          <select id="wm-pos" value={position} onChange={(e) => setPosition(e.target.value)} className={inputClass} disabled={tile}>
            {['top-left', 'top-center', 'top-right', 'center', 'bottom-left', 'bottom-center', 'bottom-right'].map((p) => (
              <option key={p} value={p}>{p.replace('-', ' ')}</option>
            ))}
          </select>
        </Field>
        <Field label="Options" htmlFor="wm-tile">
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input id="wm-tile" type="checkbox" checked={tile} onChange={(e) => setTile(e.target.checked)} className="h-4 w-4" /> Tile across image
            </label>
            <button onClick={() => logoInput.current?.click()} className="text-left text-sm font-medium text-ink-800 hover:underline">
              {logo ? 'Replace logo image' : 'Use a logo image instead'}
            </button>
            <input
              ref={logoInput}
              type="file"
              accept="image/png,image/webp,image/svg+xml,image/jpeg"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const img = new Image()
                img.onload = () => setLogo(img)
                img.src = URL.createObjectURL(file)
              }}
            />
          </div>
        </Field>
      </div>
      <Button onClick={apply} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Apply watermark
      </Button>
      <ImageResult blob={result} filename={outputFileNameSafe(image.file.name, image.file.type === 'image/jpeg' ? 'jpg' : 'png')} />
    </div>
  )
}

function anchor(position: string, W: number, H: number, w: number, h: number, pad: number) {
  const x = position.includes('left') ? pad : position.includes('right') ? W - w - pad : (W - w) / 2
  const y = position.includes('top') ? pad : position.includes('bottom') ? H - h - pad : (H - h) / 2
  return { x, y }
}

export function MemeTool() {
  const { image, load, reset } = useWorkImage()
  const [top, setTop] = useState('WHEN THE CODE COMPILES')
  const [bottom, setBottom] = useState('FIRST TIME')
  const [uppercase, setUppercase] = useState(true)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)

  const line = (t: string) => (uppercase ? t.toUpperCase() : t)
  const apply = async () => {
    if (!image) return
    setBusy(true)
    try {
      const blob = await renderCanvas(image.canvas, image.width, image.height, (ctx) => {
        ctx.drawImage(image.canvas, 0, 0)
        const fontPx = Math.max(16, Math.round(image.width / 12))
        ctx.font = `900 ${fontPx}px Impact, "Arial Black", system-ui, sans-serif`
        ctx.textAlign = 'center'
        ctx.lineWidth = Math.max(2, fontPx / 9)
        ctx.strokeStyle = '#000'
        ctx.fillStyle = '#fff'
        const draw = (text: string, y: number) => {
          const words = line(text).split(/\s+/)
          const lines: string[] = []
          let current = ''
          for (const word of words) {
            const test = current ? `${current} ${word}` : word
            if (ctx.measureText(test).width > image.width * 0.92) {
              lines.push(current)
              current = word
            } else current = test
          }
          if (current) lines.push(current)
          lines.forEach((l, i) => {
            ctx.strokeText(l, image.width / 2, y + i * fontPx * 1.05)
            ctx.fillText(l, image.width / 2, y + i * fontPx * 1.05)
          })
          return lines.length
        }
        draw(top, fontPx)
        const bottomLines = line(bottom).split('\n').length
        draw(bottom, image.height - fontPx * (bottomLines + 0.15))
      }, 'image/jpeg', 0.92)
      setResult(blob)
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image" hint="Classic top/bottom caption meme. Local font, no uploads." />

  return (
    <div className="space-y-4">
      <Bar name={image.file.name} size={`${image.width} × ${image.height} px`} url={image.url} reset={reset} />
      <img src={image.url} alt="Meme preview" className="mx-auto max-h-[360px] w-auto max-w-full rounded-xl border border-sand-200" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Top text" htmlFor="meme-top">
          <input id="meme-top" value={top} onChange={(e) => setTop(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Bottom text" htmlFor="meme-bottom">
          <input id="meme-bottom" value={bottom} onChange={(e) => setBottom(e.target.value)} className={inputClass} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="h-4 w-4" /> Force uppercase (classic meme style)
      </label>
      <Button onClick={apply} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Create meme</Button>
      <ImageResult blob={result} filename="pak-tel-meme.jpg" />
    </div>
  )
}

export function CircleProfileTool() {
  const { image, load, reset } = useWorkImage()
  const [background, setBackground] = useState('#ffffff')
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)

  const apply = async () => {
    if (!image) return
    setBusy(true)
    try {
      const side = Math.min(image.width, image.height)
      const blob = await renderCanvas(image.canvas, side, side, (ctx, canvas) => {
        ctx.fillStyle = background
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.save()
        ctx.beginPath()
        ctx.arc(side / 2, side / 2, side / 2, 0, Math.PI * 2)
        ctx.closePath()
        ctx.clip()
        const sx = (image.width - side) / 2
        const sy = (image.height - side) / 2
        ctx.drawImage(image.canvas, sx, sy, side, side, 0, 0, side, side)
        ctx.restore()
      }, PNG)
      setResult(blob)
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select a portrait" hint="Creates a square PNG with a perfect circular crop — ideal for avatars." />

  return (
    <div className="space-y-4">
      <Bar name={image.file.name} size={`${image.width} × ${image.height} px`} url={image.url} reset={reset} />
      <div className="flex justify-center gap-6 py-2">
        <div>
          <p className="mb-1 text-xs font-medium text-slate-500">Square preview</p>
          <img src={image.url} alt="" className="h-28 w-28 rounded-full object-cover ring-4 ring-white shadow-lg" style={{ background }} />
        </div>
      </div>
      <Field label="Background colour (outside the circle)" htmlFor="circle-bg">
        <input id="circle-bg" type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="h-10 w-16 cursor-pointer rounded-lg border border-sand-300" />
      </Field>
      <Button onClick={apply} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Create circle profile picture</Button>
      <ImageResult blob={result} filename="pak-tel-profile-circle.png" />
    </div>
  )
}

export function TransparentBgTool() {
  const { image, load, reset } = useWorkImage()
  const [tolerance, setTolerance] = useState(24)
  const [picked, setPicked] = useState<{ r: number; g: number; b: number } | null>(null)
  const [result, setResult] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  const pick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!image || !imgRef.current) return
    const rect = imgRef.current.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * image.width)
    const y = Math.round(((e.clientY - rect.top) / rect.height) * image.height)
    const ctx = image.canvas.getContext('2d')!
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data
    setPicked({ r, g, b })
    setResult(null)
  }

  const apply = async () => {
    if (!image || !picked) return
    setBusy(true)
    setError(null)
    try {
      const ctx = image.canvas.getContext('2d')!
      const data = ctx.getImageData(0, 0, image.width, image.height)
      const px = data.data
      const t = tolerance
      for (let i = 0; i < px.length; i += 4) {
        const d = Math.sqrt((px[i] - picked.r) ** 2 + (px[i + 1] - picked.g) ** 2 + (px[i + 2] - picked.b) ** 2)
        if (d <= t) px[i + 3] = 0
      }
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      canvas.getContext('2d')!.putImageData(data, 0, 0)
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, PNG))
      if (!blob) throw new Error('Could not encode the result.')
      setResult(blob)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!image) return <FileDropzone accept={IMAGE_ACCEPT} onFiles={load} title="Select an image with a plain background" hint="Click the background colour, then export a transparent PNG." />

  return (
    <div className="space-y-4">
      <Bar name={image.file.name} size={`${image.width} × ${image.height} px`} url={image.url} reset={reset} />
      <p className="text-sm text-slate-600">
        <Droplets className="mr-1 inline h-4 w-4 text-ink-700" aria-hidden="true" />
        Click the background in the image to sample its colour.
      </p>
      <img ref={imgRef} src={image.url} alt="Click the background to remove" onClick={pick} className="mx-auto max-h-[400px] w-auto max-w-full cursor-crosshair rounded-xl border border-sand-200" />
      {picked && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3 text-sm">
          <span className="inline-block h-6 w-6 rounded border border-sand-300" style={{ background: `rgb(${picked.r},${picked.g},${picked.b})` }} />
          <span className="font-mono text-xs text-slate-600">
            rgb({picked.r}, {picked.g}, {picked.b})
          </span>
          <label className="ml-auto flex items-center gap-2 text-slate-600">
            Tolerance
            <input type="range" min={0} max={120} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-32 accent-[var(--color-gold-600)]" />
            <span className="w-8 tabular-nums">{tolerance}</span>
          </label>
        </div>
      )}
      <Button onClick={apply} disabled={busy || !picked}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Remove colour
      </Button>
      {!picked && <Alert tone="info">Sampling is exact-colour removal with a tolerance, not AI segmentation. It works best on logos, product shots and solid backgrounds.</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      <ImageResult blob={result} filename={outputFileNameSafe(image.file.name, 'png')} note="Transparent areas are preserved in the PNG." />
    </div>
  )
}
