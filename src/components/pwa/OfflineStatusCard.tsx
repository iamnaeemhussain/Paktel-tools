import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CloudOff, DownloadCloud, WifiOff } from 'lucide-react'

type CacheState = 'unknown' | 'saved' | 'unsaved'

/**
 * Honest, page-level offline status.
 *
 * It only ever claims what the service worker actually guarantees: the *page* is
 * copied into the navigation cache when it is visited. It deliberately makes no
 * claim about the tool itself — several tools load libraries larger than the
 * precache budget and need one online use before they work offline, which is what
 * the /app/ page documents. Nothing here is decided during render, so the
 * prerendered HTML and the first client render agree.
 */
export function OfflineStatusCard() {
  const [state, setState] = useState<CacheState>('unknown')

  useEffect(() => {
    let cancelled = false
    const check = async () => {
      if (typeof caches === 'undefined') return
      try {
        const match = await caches.match(location.pathname, { ignoreSearch: true })
        if (!cancelled) setState(match ? 'saved' : 'unsaved')
      } catch {
        if (!cancelled) setState('unsaved')
      }
    }
    void check()
    return () => {
      cancelled = true
    }
  }, [])

  const Icon = state === 'saved' ? DownloadCloud : state === 'unsaved' ? CloudOff : WifiOff

  return (
    <div className="surface p-5">
      <h2 className="flex items-center gap-2 panel-title">
        <Icon className="h-4 w-4 text-gold-600" aria-hidden="true" />
        Offline use
      </h2>
      <p className="mt-2 text-[0.84rem] leading-relaxed text-slate-600">
        {state === 'saved'
          ? 'This page is saved on your device, so it opens without a connection.'
          : state === 'unsaved'
            ? 'This page is not saved yet — it will be stored on your device after this visit.'
            : 'This page is stored on your device after your first visit.'}
      </p>
      <p className="mt-2 text-[0.8rem] leading-relaxed text-slate-500">
        Tools with large processing libraries need one online use before they work offline.
        The exact list is on the{' '}
        <Link to="/app/" className="font-semibold text-ink-800 underline underline-offset-2 hover:text-gold-700">
          app and offline page
        </Link>
        .
      </p>
    </div>
  )
}
