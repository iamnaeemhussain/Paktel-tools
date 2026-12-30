import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cookie } from 'lucide-react'

const KEY = 'paktel-consent'

export function ConsentBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true)
    } catch {
      setVisible(true)
    }
  }, [])

  const choose = (value: 'granted' | 'denied') => {
    try {
      localStorage.setItem(KEY, value)
    } catch {
      /* storage may be blocked; the choice simply will not persist */
    }
    setVisible(false)
    window.dispatchEvent(new CustomEvent('paktel:consent', { detail: value }))
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie and privacy choices"
      className="fixed inset-x-0 bottom-0 z-[55] border-t border-slate-200 bg-white/95 p-4 shadow-[0_-8px_30px_-12px_rgba(15,23,42,0.25)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center">
        <Cookie className="hidden h-5 w-5 shrink-0 text-slate-500 sm:block" aria-hidden="true" />
        <p className="flex-1 text-sm leading-relaxed text-slate-600">
          We use essential storage to make the tools work. Optional analytics and advertising cookies are only used if
          you allow them — your files are never uploaded either way. See our{' '}
          <Link to="/cookie-policy/" className="font-medium text-blue-700 underline hover:text-blue-800">
            cookie policy
          </Link>{' '}
          and{' '}
          <Link to="/privacy-policy/" className="font-medium text-blue-700 underline hover:text-blue-800">
            privacy policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => choose('denied')}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Essential only
          </button>
          <button
            onClick={() => choose('granted')}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Allow optional
          </button>
        </div>
      </div>
    </div>
  )
}
