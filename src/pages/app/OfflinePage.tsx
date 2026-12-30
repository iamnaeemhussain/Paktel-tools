import { Link } from 'react-router-dom'
import { Calculator, FileText, Hash, QrCode, RefreshCw, WifiOff } from 'lucide-react'
import { usePwa } from '../../lib/pwa'

const CACHED = [
  {
    icon: FileText,
    title: 'Text tools',
    body: 'Word and character counters, case conversion, JSON formatting and validation, Base64 and URL codecs.',
    href: '/text-tools/',
  },
  {
    icon: Calculator,
    title: 'Calculators',
    body: 'Age, percentage, date duration, loan, BMI, tax and unit conversion — all arithmetic done on your device.',
    href: '/calculators/',
  },
  {
    icon: QrCode,
    title: 'QR and barcodes',
    body: 'Wi-Fi, contact, WhatsApp, SMS and link QR codes, plus EAN and UPC barcodes, generated without a connection.',
    href: '/qr-tools/',
  },
  {
    icon: Hash,
    title: 'Developer tools',
    body: 'Hashes, UUIDs, passwords, JWT decoding, timestamps, regex testing and cron descriptions.',
    href: '/developer-tools/',
  },
]

export function OfflinePage() {
  const { online } = usePwa()

  return (
    <div className="page">
      <div className="shell max-w-3xl pt-14">
        <div className="surface p-8 sm:p-10">
          <p className="eyebrow">Offline</p>
          <div className="mt-4 flex items-start gap-4">
            <span className="tile-ink h-12 w-12 shrink-0">
              <WifiOff className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="h-display text-[1.9rem] text-ink-900 sm:text-[2.3rem]">
                {online ? 'This page is not cached' : 'You are currently offline'}
              </h1>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-slate-600">
                {online
                  ? 'Pak-Tel Tools is online again, but this address was never cached on this device. Open it from the network, or pick a tool below.'
                  : 'The page you asked for was not stored on this device. Tools you have opened before still work offline — the ones below are cached with the app itself.'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
            </button>
            <Link to="/" className="btn btn-outline">
              Go to the homepage
            </Link>
            <Link to="/app/" className="btn btn-ghost">
              App settings
            </Link>
          </div>

          <h2 className="mt-9 text-[1.05rem] font-bold text-ink-900">Available without a connection</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {CACHED.map((group) => (
              <li key={group.title} className="rounded-xl border border-sand-200 bg-sand-50 p-4">
                <Link to={group.href} className="flex items-center gap-2 text-[0.9rem] font-bold text-ink-900">
                  <group.icon className="h-4 w-4 text-gold-700" aria-hidden="true" />
                  {group.title}
                </Link>
                <p className="mt-1.5 text-[0.8rem] leading-relaxed text-slate-600">{group.body}</p>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-[0.8rem] leading-relaxed text-slate-500">
            Tools that need a larger library — PDF, HEIC, ZIP, audio and video — download it the first time you use them.
            Until then they ask for a connection. Nothing you open is ever uploaded: the cache only holds the site’s own
            files.
          </p>
        </div>
      </div>
    </div>
  )
}
