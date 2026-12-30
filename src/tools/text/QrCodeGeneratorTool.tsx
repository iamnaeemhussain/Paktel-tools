import { useEffect, useRef, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { clamp, errorMessage } from '../../lib/utils'

type Mode = 'url' | 'text' | 'wifi' | 'email'

export function QrCodeGeneratorTool() {
  const [mode, setMode] = useState<Mode>('url')
  const [url, setUrl] = useState('https://pak-tel.com/')
  const [text, setText] = useState('')
  const [wifi, setWifi] = useState({ ssid: '', password: '', encryption: 'WPA', hidden: false })
  const [email, setEmail] = useState({ to: '', subject: '', body: '' })
  const [size, setSize] = useState(512)
  const [dark, setDark] = useState('#0b1220')
  const [light, setLight] = useState('#ffffff')
  const [dataUrl, setDataUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const timer = useRef<number | null>(null)

  const payload = (() => {
    if (mode === 'url') return url.trim()
    if (mode === 'text') return text
    if (mode === 'wifi') {
      const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1')
      return `WIFI:T:${wifi.encryption};S:${esc(wifi.ssid)};${wifi.encryption === 'nopass' ? '' : `P:${esc(wifi.password)};`}${wifi.hidden ? 'H:true;' : ''};`
    }
    const params = new URLSearchParams()
    if (email.subject) params.set('subject', email.subject)
    if (email.body) params.set('body', email.body)
    const query = params.toString()
    return `mailto:${email.to}${query ? `?${query}` : ''}`
  })()

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current)
    if (!payload) {
      setDataUrl('')
      return
    }
    setBusy(true)
    timer.current = window.setTimeout(async () => {
      try {
        const qrMod = (await import('qrcode')) as unknown as { default?: typeof import('qrcode') }
        const QRCode = qrMod.default
        if (!QRCode) throw new Error('The QR encoder could not be loaded. Please reload the page and try again.')
        const out = await QRCode.toDataURL(payload, {
          width: clamp(size, 128, 2048),
          margin: 2,
          errorCorrectionLevel: 'M',
          color: { dark, light },
        })
        setDataUrl(out)
        setError(null)
      } catch (err) {
        setError(errorMessage(err))
        setDataUrl('')
      } finally {
        setBusy(false)
      }
    }, 250)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [payload, size, dark, light])

  const download = () => {
    if (!dataUrl) return
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `pak-tel-qr-${mode}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-4">
        <div role="tablist" aria-label="QR code type" className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
          {(
            [
              { id: 'url', label: 'Website / URL' },
              { id: 'text', label: 'Text' },
              { id: 'wifi', label: 'Wi-Fi' },
              { id: 'email', label: 'Email' },
            ] as { id: Mode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                mode === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mode === 'url' && (
          <Field label="Website address" htmlFor="qr-url" hint="Include https:// so phones open it as a link.">
            <input id="qr-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" className={inputClass} />
          </Field>
        )}
        {mode === 'text' && (
          <Field label="Text" htmlFor="qr-text" hint="Plain text, address or phone number. Up to about 1,000 characters stays scannable.">
            <textarea id="qr-text" value={text} onChange={(e) => setText(e.target.value)} rows={4} className={inputClass} placeholder="Any text you want to embed" />
          </Field>
        )}
        {mode === 'wifi' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Network name (SSID)" htmlFor="qr-ssid">
              <input id="qr-ssid" value={wifi.ssid} onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })} className={inputClass} placeholder="MyWiFi" />
            </Field>
            <Field label="Password" htmlFor="qr-pass">
              <input id="qr-pass" value={wifi.password} onChange={(e) => setWifi({ ...wifi, password: e.target.value })} className={inputClass} placeholder="••••••••" disabled={wifi.encryption === 'nopass'} />
            </Field>
            <Field label="Security" htmlFor="qr-enc">
              <select id="qr-enc" value={wifi.encryption} onChange={(e) => setWifi({ ...wifi, encryption: e.target.value })} className={inputClass}>
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP (legacy)</option>
                <option value="nopass">Open network</option>
              </select>
            </Field>
            <label className="flex items-end gap-2 pb-3 text-sm text-slate-700">
              <input type="checkbox" checked={wifi.hidden} onChange={(e) => setWifi({ ...wifi, hidden: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />
              Hidden network
            </label>
          </div>
        )}
        {mode === 'email' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="To" htmlFor="qr-to">
              <input id="qr-to" type="email" value={email.to} onChange={(e) => setEmail({ ...email, to: e.target.value })} className={inputClass} placeholder="hello@example.com" />
            </Field>
            <Field label="Subject" htmlFor="qr-subject">
              <input id="qr-subject" value={email.subject} onChange={(e) => setEmail({ ...email, subject: e.target.value })} className={inputClass} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Message (optional)" htmlFor="qr-body">
                <textarea id="qr-body" value={email.body} onChange={(e) => setEmail({ ...email, body: e.target.value })} rows={3} className={inputClass} />
              </Field>
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Colours" htmlFor="qr-dark">
            <div className="flex items-center gap-2">
              <input id="qr-dark" type="color" value={dark} onChange={(e) => setDark(e.target.value)} aria-label="QR module colour" className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300" />
              <input type="color" value={light} onChange={(e) => setLight(e.target.value)} aria-label="QR background colour" className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300" />
              <button onClick={() => { setDark('#0b1220'); setLight('#ffffff') }} className="text-xs font-medium text-blue-700 hover:underline">Reset</button>
            </div>
          </Field>
          <Field label="Image size" htmlFor="qr-size">
            <select id="qr-size" value={size} onChange={(e) => setSize(Number(e.target.value))} className={inputClass}>
              <option value={256}>256 × 256 px</option>
              <option value={512}>512 × 512 px</option>
              <option value={1024}>1024 × 1024 px</option>
              <option value={2048}>2048 × 2048 px (print)</option>
            </select>
          </Field>
        </div>

        {error && <Alert tone="error">{error}</Alert>}
        {!payload && <Alert tone="info">Fill in the field above to generate your QR code.</Alert>}
        <p className="text-xs text-slate-500">
          Generated locally with an open-source encoder. QR codes are static — they never expire and do not redirect
          through us.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="grid w-full place-items-center rounded-xl bg-white p-3 ring-1 ring-slate-200">
          {busy ? (
            <Loader2 className="my-16 h-6 w-6 animate-spin text-slate-400" aria-hidden="true" />
          ) : dataUrl ? (
            <img src={dataUrl} alt="Generated QR code" className="h-auto w-full max-w-[220px]" />
          ) : (
            <div className="my-16 text-center text-xs text-slate-500">Preview appears here</div>
          )}
        </div>
        <Button onClick={download} disabled={!dataUrl} className="w-full">
          <Download className="h-4 w-4" aria-hidden="true" /> Download PNG
        </Button>
        <p className="text-center text-[11px] text-slate-500">Test-scan with your phone before printing.</p>
      </div>
    </div>
  )
}
