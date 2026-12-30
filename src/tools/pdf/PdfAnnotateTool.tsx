import { useRef, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes } from '../../lib/utils'
import { loadPdfLib } from './pdfLib'

type Mode = 'numbers' | 'watermark' | 'text' | 'signature'

export function PdfAnnotateTool({ mode }: { mode: Mode }) {
  const [file, setFile] = useState<File | null>(null)
  const [pages, setPages] = useState(0)
  const [text, setText] = useState(mode === 'watermark' ? 'CONFIDENTIAL' : mode === 'numbers' ? 'Page {n} of {total}' : 'Inserted text')
  const [size, setSize] = useState(mode === 'watermark' ? 48 : 14)
  const [opacity, setOpacity] = useState(mode === 'watermark' ? 18 : 100)
  const [color, setColor] = useState('#111827')
  const [position, setPosition] = useState(mode === 'numbers' ? 'bottom-center' : 'center')
  const [start, setStart] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState<Blob | null>(null)
  const [signature, setSignature] = useState<{ bytes: ArrayBuffer; type: 'png' | 'jpg' } | null>(null)
  const sigInput = useRef<HTMLInputElement>(null)

  const onFiles = async (files: File[]) => {
    setError(null)
    setOutput(null)
    try {
      const doc = await loadPdfLib(await files[0].arrayBuffer())
      setFile(files[0])
      setPages(doc.getPageCount())
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const run = async () => {
    if (!file) return
    setBusy(true)
    setError(null)
    setOutput(null)
    try {
      const { StandardFonts, rgb, degrees } = await import('pdf-lib')
      const doc = await loadPdfLib(await file.arrayBuffer())
      const font = await doc.embedFont(StandardFonts.HelveticaBold)
      const c = hexToRgb(color)
      const rgbColor = rgb(c.r, c.g, c.b)

      doc.getPages().forEach((page, index) => {
        const { width, height } = page.getSize()
        if (mode === 'numbers') {
          const label = text.replace('{n}', String(index + start)).replace('{total}', String(pages))
          const fontSize = Math.min(size, 24)
          const textWidth = font.widthOfTextAtSize(label, fontSize)
          const x = position.includes('left') ? 36 : position.includes('right') ? width - textWidth - 36 : (width - textWidth) / 2
          const y = position.includes('top') ? height - fontSize - 24 : 24
          page.drawText(label, { x, y, size: fontSize, font, color: rgbColor })
          return
        }

        if (mode === 'text') {
          const lines = text.split('\n')
          const fontSize = Math.min(size, 48)
          let y = height * 0.75
          for (const l of lines) {
            page.drawText(l, { x: 48, y, size: fontSize, font, color: rgbColor, opacity: opacity / 100 })
            y -= fontSize * 1.4
          }
          return
        }

        if (mode === 'watermark') {
          if (!text.trim()) return
          const fontSize = Math.min(size, Math.min(width, height) / 4)
          const textWidth = font.widthOfTextAtSize(text, fontSize)
          page.drawText(text, {
            x: (width - textWidth * 0.7) / 2,
            y: height / 2 - fontSize / 3,
            size: fontSize,
            font,
            color: rgbColor,
            opacity: opacity / 100,
            rotate: degrees(35),
          })
        }
      })

      if (mode === 'signature' && signature) {
        const img = signature.type === 'png' ? await doc.embedPng(signature.bytes) : await doc.embedJpg(signature.bytes)
        const page = doc.getPages()[0]
        const { width } = page.getSize()
        const w = Math.min(width * 0.28, img.width)
        const h = (img.height / img.width) * w
        page.drawImage(img, { x: width - w - 48, y: 48, width: w, height: h, opacity: opacity / 100 })
      }

      const bytes = await doc.save()
      setOutput(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
    } catch (err) {
      const message = errorMessage(err)
      setError(
        /WinAnsi|cannot encode/i.test(message)
          ? 'That text contains characters the standard PDF font cannot encode (for example Arabic, Urdu or emoji). Use Latin text for PDF annotations.'
          : message,
      )
    } finally {
      setBusy(false)
    }
  }

  if (!file) return <FileDropzone accept=".pdf,application/pdf" onFiles={onFiles} title="Select a PDF" hint="Annotations are written locally with pdf-lib." />

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-xs font-bold text-rose-700">PDF</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{file.name}</p>
          <p className="text-xs text-slate-500">{pages} page{pages === 1 ? '' : 's'} · {formatBytes(file.size)}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { setFile(null); setOutput(null) }}>Change file</Button>
      </div>

      {mode === 'signature' ? (
        <div className="space-y-3">
          <Field label="Signature image (PNG with transparency works best)" htmlFor="sig-file">
            <input
              id="sig-file"
              ref={sigInput}
              type="file"
              accept="image/png,image/jpeg"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                setSignature({ bytes: await f.arrayBuffer(), type: f.type === 'image/png' ? 'png' : 'jpg' })
              }}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-ink-900 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
            />
          </Field>
          <Field label={`Signature opacity — ${opacity}%`} htmlFor="sig-opacity">
            <input id="sig-opacity" type="range" min={20} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
          <Alert tone="info">The signature is placed on page 1, bottom-right. Move it afterwards with any PDF reader if needed.</Alert>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={mode === 'numbers' ? 'Number format' : 'Text'} htmlFor="ann-text" hint={mode === 'numbers' ? 'Use {n} for the number and {total} for the page count.' : undefined}>
            <input id="ann-text" value={text} onChange={(e) => setText(e.target.value)} className={inputClass} />
          </Field>
          <Field label={`Font size — ${size} pt`} htmlFor="ann-size">
            <input id="ann-size" type="range" min={8} max={120} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
          <Field label="Position" htmlFor="ann-pos">
            <select id="ann-pos" value={position} onChange={(e) => setPosition(e.target.value)} className={inputClass}>
              {mode === 'numbers'
                ? ['bottom-center', 'bottom-left', 'bottom-right', 'top-center', 'top-right'].map((p) => <option key={p} value={p}>{p.replace('-', ' ')}</option>)
                : ['center', 'top-left', 'top-right', 'bottom-left', 'bottom-right'].map((p) => <option key={p} value={p}>{p.replace('-', ' ')}</option>)}
            </select>
          </Field>
          <Field label="Colour" htmlFor="ann-color">
            <input id="ann-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-16 cursor-pointer rounded-lg border border-sand-300" />
          </Field>
          {mode === 'watermark' && (
            <Field label={`Opacity — ${opacity}%`} htmlFor="ann-opacity">
              <input id="ann-opacity" type="range" min={4} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
            </Field>
          )}
          {mode === 'numbers' && (
            <Field label="Start numbering at" htmlFor="ann-start">
              <input id="ann-start" type="number" min={1} value={start} onChange={(e) => setStart(Math.max(1, Number(e.target.value)))} className={inputClass} />
            </Field>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button onClick={run} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? 'Writing…' : 'Apply and download'}
        </Button>
        {output && (
          <Button variant="secondary" onClick={() => downloadBlob(output, `pak-tel-${mode}.pdf`)}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download PDF ({formatBytes(output.size)})
          </Button>
        )}
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {output && <Alert tone="success">Saved. Your original PDF is untouched.</Alert>}
    </div>
  )
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '')
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16)
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }
}
