import { useEffect, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage } from '../../lib/utils'

type QrType = 'wifi' | 'vcard' | 'sms' | 'whatsapp' | 'phone' | 'location' | 'email' | 'event'

const TITLES: Record<QrType, string> = {
  wifi: 'Wi-Fi network',
  vcard: 'Contact card (vCard)',
  sms: 'Pre-filled SMS',
  whatsapp: 'WhatsApp chat',
  phone: 'Phone call',
  location: 'Map location',
  email: 'Email message',
  event: 'Calendar event',
}

const escapeWifi = (s: string) => s.replace(/([\\;,:"])/g, '\\$1')

export function QrPayloadTool({ type }: { type: QrType }) {
  const [fields, setFields] = useState<Record<string, string>>((): Record<string, string> =>
    type === 'wifi'
      ? { ssid: '', password: '', encryption: 'WPA' }
      : type === 'vcard'
        ? { first: '', last: '', phone: '', email: '', org: '', title: '', url: '' }
        : type === 'sms'
          ? { phone: '', message: '' }
          : type === 'whatsapp'
            ? { phone: '', message: '' }
            : type === 'phone'
              ? { phone: '' }
              : type === 'location'
                ? { lat: '', lng: '', label: '' }
                : type === 'email'
                  ? { to: '', subject: '', body: '' }
                  : { title: '', start: '', end: '', location: '', description: '' },
  )
  const [size, setSize] = useState(512)
  const [dark, setDark] = useState('#0b1220')
  const [light, setLight] = useState('#ffffff')
  const [dataUrl, setDataUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const payload = buildPayload(type, fields)

  useEffect(() => {
    if (!payload) {
      setDataUrl('')
      return
    }
    let cancelled = false
    setBusy(true)
    const timer = window.setTimeout(async () => {
      try {
        const qrMod = (await import('qrcode')) as unknown as { default?: typeof import('qrcode') }
        const QRCode = qrMod.default
        if (!QRCode) throw new Error('The QR encoder could not be loaded. Reload the page and try again.')
        const out = await QRCode.toDataURL(payload, { width: Math.min(2048, Math.max(128, size)), margin: 2, errorCorrectionLevel: 'M', color: { dark, light } })
        if (!cancelled) {
          setDataUrl(out)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err))
      } finally {
        if (!cancelled) setBusy(false)
      }
    }, 200)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [payload, size, dark, light])

  const field = (key: string, label: string, placeholder = '', inputType = 'text') => (
    <Field label={label} htmlFor={`qr-${key}`}>
      <input id={`qr-${key}`} type={inputType} value={fields[key] ?? ''} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} placeholder={placeholder} className={inputClass} />
    </Field>
  )

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {type === 'wifi' && (
          <>
            {field('ssid', 'Network name (SSID)', 'HomeWiFi')}
            {field('password', 'Password', 'leave blank for open networks')}
            <Field label="Security" htmlFor="qr-encryption">
              <select id="qr-encryption" value={fields.encryption} onChange={(e) => setFields({ ...fields, encryption: e.target.value })} className={inputClass}>
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP (legacy)</option>
                <option value="nopass">Open network</option>
              </select>
            </Field>
          </>
        )}
        {type === 'vcard' && (
          <>
            {field('first', 'First name', 'Ayesha')}
            {field('last', 'Last name', 'Khan')}
            {field('phone', 'Phone', '+92 300 1234567', 'tel')}
            {field('email', 'Email', 'name@example.com', 'email')}
            {field('org', 'Organisation', 'Pak-Tel')}
            {field('title', 'Job title', 'Support engineer')}
            {field('url', 'Website', 'https://example.com', 'url')}
          </>
        )}
        {(type === 'sms' || type === 'whatsapp' || type === 'phone') && (
          <>
            {field('phone', type === 'whatsapp' ? 'WhatsApp number with country code' : 'Phone number with country code', '+923001234567', 'tel')}
            {type !== 'phone' && (
              <Field label="Message" htmlFor="qr-message">
                <textarea id="qr-message" value={fields.message ?? ''} onChange={(e) => setFields({ ...fields, message: e.target.value })} rows={3} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
              </Field>
            )}
          </>
        )}
        {type === 'location' && (
          <>
            {field('lat', 'Latitude', '33.6844')}
            {field('lng', 'Longitude', '73.0479')}
            {field('label', 'Label', 'Islamabad')}
          </>
        )}
        {type === 'email' && (
          <>
            {field('to', 'To', 'hello@example.com', 'email')}
            {field('subject', 'Subject', 'Hello')}
            <Field label="Body" htmlFor="qr-body">
              <textarea id="qr-body" value={fields.body ?? ''} onChange={(e) => setFields({ ...fields, body: e.target.value })} rows={3} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
            </Field>
          </>
        )}
        {type === 'event' && (
          <>
            {field('title', 'Event title', 'Team meeting')}
            {field('start', 'Starts', '', 'datetime-local')}
            {field('end', 'Ends', '', 'datetime-local')}
            {field('location', 'Location', 'Office')}
            {field('description', 'Description', 'Agenda')}
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Image size" htmlFor="qr-size">
          <select id="qr-size" value={size} onChange={(e) => setSize(Number(e.target.value))} className={inputClass}>
            <option value={256}>256 px</option>
            <option value={512}>512 px</option>
            <option value={1024}>1024 px</option>
            <option value={2048}>2048 px (print)</option>
          </select>
        </Field>
        <Field label="Foreground" htmlFor="qr-dark">
          <input id="qr-dark" type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="h-10 w-16 cursor-pointer rounded-lg border border-slate-300" />
        </Field>
        <Field label="Background" htmlFor="qr-light">
          <input id="qr-light" type="color" value={light} onChange={(e) => setLight(e.target.value)} className="h-10 w-16 cursor-pointer rounded-lg border border-slate-300" />
        </Field>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:flex-row">
        <div className="grid h-52 w-52 shrink-0 place-items-center rounded-xl bg-white p-2 shadow-sm">
          {dataUrl ? <img src={dataUrl} alt={`${TITLES[type]} QR code`} className="h-full w-full" /> : busy ? <Loader2 className="h-6 w-6 animate-spin text-slate-400" aria-hidden="true" /> : <span className="px-4 text-center text-xs text-slate-400">Fill the fields to generate a QR code</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-3 text-center sm:text-left">
          <p className="text-sm text-slate-600">
            {TITLES[type]} QR code. Scanning it opens the relevant app with the details already filled in.
          </p>
          {dataUrl && (
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              <Button variant="secondary" onClick={() => downloadBlob(dataUrlToBlob(dataUrl), `pak-tel-${type}-qr.png`)}>
                <Download className="h-4 w-4" aria-hidden="true" /> Download PNG
              </Button>
              <Button variant="ghost" onClick={() => downloadBlob(new Blob([`${type.toUpperCase()} QR payload:\n\n${payload}\n`], { type: 'text/plain' }), `pak-tel-${type}-payload.txt`)}>
                Save payload text
              </Button>
            </div>
          )}
          {payload && <pre className="scroll-slim max-h-24 overflow-auto rounded-lg bg-white p-2 text-left font-mono text-[11px] break-all whitespace-pre-wrap text-slate-500">{payload}</pre>}
        </div>
      </div>
      <p className="text-xs text-slate-500">QR codes are rendered locally with the <code>qrcode</code> library. Do not put passwords or personal data in a QR code you print in public — QR codes are readable by anyone with a camera.</p>
    </div>
  )
}

function buildPayload(type: QrType, f: Record<string, string>): string {
  switch (type) {
    case 'wifi':
      if (!f.ssid) return ''
      return `WIFI:T:${f.encryption || 'WPA'};S:${escapeWifi(f.ssid)};${f.encryption === 'nopass' ? '' : `P:${escapeWifi(f.password ?? '')};`};`
    case 'vcard': {
      if (!f.first && !f.last && !f.phone && !f.email) return ''
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${f.last ?? ''};${f.first ?? ''};;;`,
        `FN:${[f.first, f.last].filter(Boolean).join(' ')}`,
        f.org ? `ORG:${f.org}` : '',
        f.title ? `TITLE:${f.title}` : '',
        f.phone ? `TEL;TYPE=CELL:${f.phone}` : '',
        f.email ? `EMAIL:${f.email}` : '',
        f.url ? `URL:${f.url}` : '',
        'END:VCARD',
      ]
      return lines.filter(Boolean).join('\n')
    }
    case 'sms':
      if (!f.phone) return ''
      return `SMSTO:${f.phone}:${f.message ?? ''}`
    case 'whatsapp': {
      const digits = (f.phone ?? '').replace(/[^\d]/g, '')
      if (!digits) return ''
      return `https://wa.me/${digits}${f.message ? `?text=${encodeURIComponent(f.message)}` : ''}`
    }
    case 'phone':
      return f.phone ? `tel:${f.phone.replace(/\s+/g, '')}` : ''
    case 'location': {
      if (!f.lat || !f.lng) return ''
      const query = f.label ? `${f.lat},${f.lng}(${encodeURIComponent(f.label)})` : `${f.lat},${f.lng}`
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    }
    case 'email': {
      if (!f.to) return ''
      const params = new URLSearchParams()
      if (f.subject) params.set('subject', f.subject)
      if (f.body) params.set('body', f.body)
      const query = params.toString()
      return `mailto:${f.to}${query ? `?${query}` : ''}`
    }
    case 'event': {
      if (!f.title || !f.start) return ''
      const stamp = (value: string) => {
        const d = new Date(value)
        return Number.isNaN(d.getTime()) ? '' : `${d.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`
      }
      const start = stamp(f.start)
      const end = f.end ? stamp(f.end) : start
      return ['BEGIN:VEVENT', `SUMMARY:${f.title}`, `DTSTART:${start}`, `DTEND:${end}`, f.location ? `LOCATION:${f.location}` : '', f.description ? `DESCRIPTION:${f.description}` : '', 'END:VEVENT'].filter(Boolean).join('\n')
    }
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, base64] = dataUrl.split(',')
  const mime = /:(.*?);/.exec(meta)?.[1] ?? 'image/png'
  const binary = atob(base64)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new Blob([bytes], { type: mime })
}

/* ------------------------------------------------------------------ barcodes */
export function BarcodeTool({ format }: { format: 'CODE128' | 'EAN13' | 'EAN8' | 'UPC' | 'CODE39' | 'ITF14' | 'MSI' | 'pharmacode' }) {
  const [value, setValue] = useState(format === 'EAN13' ? '5901234123457' : format === 'EAN8' ? '96385074' : format === 'UPC' ? '123456789012' : format === 'ITF14' ? '10012345000017' : 'PAK-TEL-001')
  const [svg, setSvg] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(async () => {
      if (!value) {
        setSvg('')
        return
      }
      try {
        const mod = (await import('jsbarcode')) as unknown as { default?: typeof import('jsbarcode') }
        const JsBarcode = mod.default
        if (!JsBarcode) throw new Error('The barcode library could not be loaded. Reload and try again.')
        const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        JsBarcode(node, value, {
          format,
          displayValue: true,
          width: 2,
          height: 90,
          margin: 12,
          background: '#ffffff',
          lineColor: '#0b1220',
          fontSize: 16,
          valid: (valid: boolean) => {
            if (!valid) throw new Error('That value is not valid for this barcode format.')
          },
        })
        if (!cancelled) {
          setSvg(node.outerHTML)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setSvg('')
          setError(
            /not valid|invalid/i.test(String(err))
              ? `${format} requires a specific number of digits and a valid check digit. ${format === 'EAN13' ? 'Enter 12 or 13 digits.' : format === 'EAN8' ? 'Enter 7 or 8 digits.' : format === 'UPC' ? 'Enter 11 or 12 digits.' : 'Check the format rules and try again.'}`
              : errorMessage(err),
          )
        }
      }
    }, 200)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [value, format])

  return (
    <div className="space-y-4">
      <Field label="Value to encode" htmlFor="barcode-value" hint={format === 'CODE128' ? 'Any text or numbers. CODE128 is the most flexible format.' : 'This format only accepts digits — usually with a check digit.'}>
        <input id="barcode-value" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
      </Field>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="grid min-h-[180px] place-items-center rounded-xl border border-slate-200 bg-white p-4">
        {svg ? <div className="max-w-full overflow-x-auto [&>svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} /> : <span className="text-sm text-slate-400">Barcode preview appears here</span>}
      </div>
      {svg && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `pak-tel-barcode-${format}.svg`)}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download SVG
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              const blob = new Blob([svg], { type: 'image/svg+xml' })
              const url = URL.createObjectURL(blob)
              const img = new Image()
              img.onload = () => {
                const canvas = document.createElement('canvas')
                canvas.width = img.width * 2
                canvas.height = img.height * 2
                const ctx = canvas.getContext('2d')!
                ctx.fillStyle = '#fff'
                ctx.fillRect(0, 0, canvas.width, canvas.height)
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
                canvas.toBlob((png) => {
                  if (png) downloadBlob(png, `pak-tel-barcode-${format}.png`)
                }, 'image/png')
                URL.revokeObjectURL(url)
              }
              img.src = url
            }}
          >
            <Download className="h-4 w-4" aria-hidden="true" /> Download PNG
          </Button>
        </div>
      )}
      <p className="text-xs text-slate-500">
        Barcodes are generated with jsbarcode. Retail formats (EAN/UPC) include a check digit that must match the value — the library rejects invalid numbers rather than producing a barcode that will not scan.
      </p>
    </div>
  )
}
