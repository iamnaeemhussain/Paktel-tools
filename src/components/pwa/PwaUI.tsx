import { useEffect, useState } from 'react'
import { Download, RefreshCw, Wifi, WifiOff, X } from 'lucide-react'
import { usePwa } from '../../lib/pwa'

/** Small, unobtrusive status pill. Never blocks the tool area. */
export function OfflineBanner() {
  const { online, reconnected } = usePwa()
  if (online && !reconnected) return null

  return (
    <div className="fixed bottom-4 left-4 z-[54] max-w-[min(22rem,calc(100vw-2rem))]">
      <div
        role="status"
        aria-live="polite"
        className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[0.8rem] shadow-[var(--shadow-lift)] ${
          online
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : 'border-amber-300 bg-amber-50 text-amber-900'
        }`}
      >
        {online ? (
          <Wifi className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>
          {online ? (
            'Your connection has been restored.'
          ) : (
            <>
              <strong className="font-semibold">You are offline.</strong> Pages and tools you have already opened keep
              working.
            </>
          )}
        </span>
      </div>
    </div>
  )
}

/** Shown only when a newer service worker is waiting. */
export function UpdateToast() {
  const { updateReady, applyUpdate, dismissUpdate } = usePwa()
  if (!updateReady) return null

  return (
    <div className="fixed inset-x-3 bottom-4 z-[56] mx-auto max-w-md">
      <div
        role="status"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-300 bg-white px-4 py-3 text-[0.85rem] shadow-[var(--shadow-lift)]"
      >
        <RefreshCw className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-ink-900">A new version of Pak-Tel Tools is available.</p>
        <button type="button" onClick={applyUpdate} className="btn btn-primary btn-sm">
          Refresh
        </button>
        <button
          type="button"
          onClick={dismissUpdate}
          aria-label="Dismiss update notification"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-sand-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/**
 * Install button.
 *
 * Renders nothing until the browser offers an install prompt, so the prerendered HTML and the
 * first client render agree. iOS Safari never fires that event — the /app/ page carries the
 * Add to Home Screen instructions instead.
 */
export function InstallButton({
  size = 'sm',
  variant = 'gold',
  label = 'Install app',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'gold' | 'outline' | 'primary'
  label?: string
  className?: string
}) {
  const { canInstall, installed, install } = usePwa()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  if (installed || !canInstall) return null

  return (
    <button
      type="button"
      className={`btn btn-${variant} ${size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : ''} ${className}`}
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        setFailed(false)
        const outcome = await install()
        setBusy(false)
        if (outcome === 'unavailable') setFailed(true)
      }}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      {busy ? 'Opening…' : failed ? 'Use the browser menu' : label}
    </button>
  )
}

/** Values that only exist in the browser; used by the app settings page. */
export function useClientFlag() {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return ready
}
