import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { InstallButton, useClientFlag } from '../../components/pwa/PwaUI'
import { clearAppCaches, getStorageInfo, usePwa, type StorageInfo } from '../../lib/pwa'
import { formatBytes } from '../../lib/utils'

const PLATFORMS = [
  {
    name: 'Android (Chrome, Edge, Samsung Internet)',
    install: 'Tap the “Install app” button, or use the browser menu → “Install app” / “Add to Home screen”.',
    offline: 'Yes — the installed app opens without a connection and lists what is cached.',
  },
  {
    name: 'iPhone and iPad (Safari 16.4+)',
    install: 'Tap Share → “Add to Home Screen”. Safari does not show an automatic install prompt.',
    offline: 'Yes — pages and tools you have opened stay available; heavy libraries are cached on first use.',
  },
  {
    name: 'Windows and macOS (Chrome, Edge)',
    install: 'Use the install icon in the address bar, or menu → “Apps” → “Install this site as an app”.',
    offline: 'Yes — the installed window works like any desktop app, including offline pages.',
  },
  {
    name: 'Safari on macOS 17+',
    install: 'File → “Add to Dock”.',
    offline: 'Yes, with the same cached content as the website.',
  },
  {
    name: 'Firefox (desktop and Android)',
    install: 'No install prompt. The website itself works normally and keeps a service worker cache.',
    offline: 'Partly — pages you visited are available; a hard refresh while offline falls back to the offline page.',
  },
]

const OFFLINE_GROUPS = [
  {
    title: 'Cached on install',
    body: 'The application shell, the home page, the category pages once visited, the offline page, all shared interface code and every tool smaller than 160 KB — the text tools, developer tools, calculators, QR and barcode generators, colour and most image utilities.',
  },
  {
    title: 'Cached on first use',
    body: 'PDF tools (PDF.js and pdf-lib), HEIC conversion, ZIP archives, audio encoding and video re-encoding download a library the first time you open them. Once that has happened, the same tool works offline.',
  },
  {
    title: 'Never leaves your device',
    body: 'Your files are read and processed in the page. The service worker only caches the site’s own files; it never stores, uploads or caches anything you open in a tool.',
  },
]

export function AppPage() {
  const { online, installed, offlineReady, canInstall, updateReady, applyUpdate } = usePwa()
  const ready = useClientFlag()
  const [storage, setStorage] = useState<StorageInfo | null>(null)
  const [clearing, setClearing] = useState(false)
  const [cleared, setCleared] = useState(false)

  const refreshStorage = useCallback(async () => {
    setStorage(await getStorageInfo())
  }, [])

  useEffect(() => {
    void refreshStorage()
  }, [refreshStorage])

  const usagePercent =
    storage && storage.quota > 0 ? Math.min(100, Math.round((storage.usage / storage.quota) * 100)) : 0

  return (
    <div className="page">
      <div className="shell pt-5">
        <Breadcrumbs items={[{ label: 'App' }]} />
      </div>

      <div className="shell mt-5">
        <header className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-gold">
              <Smartphone aria-hidden="true" /> Progressive web app
            </span>
            <span className="chip chip-mint">
              <ShieldCheck aria-hidden="true" /> Nothing uploaded
            </span>
            <span className="chip">Same tools, same privacy</span>
          </div>
          <h1 className="h-display mt-4 text-[2.1rem] text-ink-900 sm:text-[2.7rem]">Install Pak-Tel Tools</h1>
          <p className="mt-3 text-[1.02rem] leading-relaxed text-slate-600">
            Pak-Tel Tools is a normal website that can also be installed like an app. Installation adds a home-screen
            icon, a standalone window and offline copies of the pages and tools you have already opened. It does not add
            an account, a subscription or a single upload.
          </p>
        </header>
      </div>

      <div className="shell mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="surface p-6 sm:p-7">
            <h2 className="section-title text-[1.35rem]">Install on your device</h2>
            <p className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-slate-600">
              The button below appears when your browser supports the standard install flow. If it is missing, use the
              per-browser instructions further down — every modern browser can still use the site normally.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <InstallButton size="md" label="Install app" />
              {ready && installed && (
                <span className="chip chip-mint">
                  <CheckCircle2 aria-hidden="true" /> Already installed
                </span>
              )}
              {!ready || (!installed && !canInstall) ? (
                <span className="chip">
                  <Download aria-hidden="true" /> Use the browser menu to install
                </span>
              ) : null}
            </div>
            <p className="mt-3 text-[0.8rem] text-slate-500">
              Nothing is downloaded from an app store, and the installed app is the same code that runs in the tab.
            </p>
          </section>

          <section aria-labelledby="status" className="surface p-6 sm:p-7">
            <h2 id="status" className="section-title text-[1.35rem]">
              App status
            </h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-4">
                <dt className="panel-title">Connection</dt>
                <dd className="mt-1 flex items-center gap-2 text-[0.9rem] font-semibold text-ink-900">
                  {online ? (
                    <>
                      <Wifi className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Online
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-4 w-4 text-amber-600" aria-hidden="true" /> Offline
                    </>
                  )}
                </dd>
                <dd className="mt-1 text-[0.78rem] text-slate-500">
                  {online ? 'Pages load from the network first, then from cache.' : 'Cached pages and tools still work.'}
                </dd>
              </div>
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-4">
                <dt className="panel-title">Offline cache</dt>
                <dd className="mt-1 text-[0.9rem] font-semibold text-ink-900">
                  {offlineReady ? 'Active' : 'Not active yet'}
                </dd>
                <dd className="mt-1 text-[0.78rem] text-slate-500">
                  {offlineReady
                    ? 'A service worker is caching this site on your device.'
                    : 'Reload the page once to let the service worker start.'}
                </dd>
              </div>
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-4">
                <dt className="panel-title">Installed app</dt>
                <dd className="mt-1 text-[0.9rem] font-semibold text-ink-900">{installed ? 'Yes' : 'Not installed'}</dd>
                <dd className="mt-1 text-[0.78rem] text-slate-500">
                  {installed ? 'Running in standalone mode.' : 'The website works fully without installing.'}
                </dd>
              </div>
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-4">
                <dt className="panel-title">Version</dt>
                <dd className="mt-1 text-[0.9rem] font-semibold text-ink-900">{__APP_VERSION__}</dd>
                <dd className="mt-1 text-[0.78rem] text-slate-500">
                  {updateReady ? 'A newer version is ready.' : 'Updates arrive automatically on your next visit.'}
                </dd>
              </div>
            </dl>
            {updateReady && (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-gold-300 bg-gold-50 px-4 py-3 text-[0.85rem] text-ink-900">
                <RefreshCw className="h-4 w-4 text-gold-700" aria-hidden="true" />
                A new version of Pak-Tel Tools is available.
                <button type="button" className="btn btn-primary btn-sm" onClick={applyUpdate}>
                  Refresh now
                </button>
              </div>
            )}
          </section>

          <section aria-labelledby="storage" className="surface p-6 sm:p-7">
            <h2 id="storage" className="section-title text-[1.35rem]">
              Storage on this device
            </h2>
            <p className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-slate-600">
              The offline cache holds the site’s own files only. Clearing it removes cached pages, icons and tool code;
              your files were never stored here, and your consent choice is kept.
            </p>

            <div className="mt-4 rounded-xl border border-sand-200 bg-sand-50 p-4">
              {storage && storage.supported ? (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[0.9rem] font-semibold text-ink-900">
                      {formatBytes(storage.usage)} of {formatBytes(storage.quota)} used
                    </p>
                    <p className="text-[0.78rem] text-slate-500">
                      {storage.caches} {storage.caches === 1 ? 'cache' : 'caches'} for this site
                    </p>
                  </div>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-sand-300"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={usagePercent}
                    aria-label="Estimated storage used"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-700"
                      style={{ width: `${Math.max(usagePercent, 1)}%` }}
                    />
                  </div>
                </>
              ) : (
                <p className="text-[0.85rem] text-slate-600">
                  This browser does not report storage usage. You can still clear the cache below.
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={clearing}
                  onClick={async () => {
                    setClearing(true)
                    setCleared(false)
                    await clearAppCaches()
                    await refreshStorage()
                    setClearing(false)
                    setCleared(true)
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {clearing ? 'Clearing…' : 'Clear cached app files'}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => void refreshStorage()}>
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Recount
                </button>
                {cleared && (
                  <span role="status" className="text-[0.8rem] text-emerald-700">
                    Cached app files cleared. Reload to rebuild the cache.
                  </span>
                )}
              </div>
            </div>

            <p className="mt-3 flex items-start gap-2 text-[0.78rem] text-slate-500">
              <HardDrive className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Browsers may clear caches automatically when a device runs low on space. The site then falls back to the
              network and rebuilds the cache on the next visit.
            </p>
          </section>

          <section aria-labelledby="offline-tools" className="surface p-6 sm:p-7">
            <h2 id="offline-tools" className="section-title text-[1.35rem]">
              What works offline
            </h2>
            <div className="mt-4 space-y-4">
              {OFFLINE_GROUPS.map((group) => (
                <div key={group.title}>
                  <h3 className="text-[0.95rem] font-bold text-ink-900">{group.title}</h3>
                  <p className="mt-1 text-[0.88rem] leading-relaxed text-slate-600">{group.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[0.85rem] leading-relaxed text-slate-600">
              No tool on Pak-Tel needs a server to do its work, so nothing here depends on a live connection once its
              code is cached. Tools that fetch an extra library show the usual loading message the first time and then
              keep working offline.
            </p>
          </section>

          <section aria-labelledby="browsers" className="surface p-6 sm:p-7">
            <h2 id="browsers" className="section-title text-[1.35rem]">
              Install and offline support by browser
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-left text-[0.85rem]">
                <thead>
                  <tr className="border-b border-sand-200 text-[0.72rem] uppercase tracking-[0.1em] text-slate-500">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Browser
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Installing
                    </th>
                    <th scope="col" className="py-2 font-semibold">
                      Offline
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {PLATFORMS.map((platform) => (
                    <tr key={platform.name} className="border-b border-sand-200/70 last:border-0">
                      <th scope="row" className="py-3 pr-4 align-top font-semibold text-ink-900">
                        {platform.name}
                      </th>
                      <td className="py-3 pr-4 align-top text-slate-600">{platform.install}</td>
                      <td className="py-3 align-top text-slate-600">{platform.offline}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="pwa-help" className="surface p-6 sm:p-7">
            <h2 id="pwa-help" className="section-title text-[1.35rem]">
              If something does not work
            </h2>
            <ul className="mt-3 space-y-2.5 text-[0.88rem] leading-relaxed text-slate-600">
              <li className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>
                  <strong className="text-ink-900">No install option?</strong> Desktop Firefox and older Safari builds do
                  not offer installation. The website is identical in a tab, including offline caching.
                </span>
              </li>
              <li className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>
                  <strong className="text-ink-900">An update never appears?</strong> Close every Pak-Tel tab and reopen
                  one; the new version takes over on the next launch. The banner appears only when a newer build is
                  waiting.
                </span>
              </li>
              <li className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>
                  <strong className="text-ink-900">Offline page instead of a tool?</strong> That page was not cached on
                  this device yet. Reconnect, open the tool once, and it stays available.
                </span>
              </li>
              <li className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>
                  <strong className="text-ink-900">Storage full?</strong> Use “Clear cached app files” above; the site
                  reloads from the network and rebuilds a smaller cache.
                </span>
              </li>
            </ul>
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-[5.5rem]">
          <div className="rounded-2xl border border-ink-900 bg-ink-950 p-5 text-[0.85rem] text-slate-300">
            <h2 className="flex items-center gap-2 font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Same privacy, installed
            </h2>
            <p className="mt-2 leading-relaxed">
              Installing changes where the icon lives, not how the tools work. Files are still processed inside your
              browser and never uploaded — the service worker only caches the site’s own code.
            </p>
            <Link
              to="/guides/browser-based-conversion-privacy/"
              className="mt-3 inline-block font-medium text-gold-300 underline underline-offset-2"
            >
              How to verify it in 60 seconds
            </Link>
          </div>

          <div className="surface p-5">
            <h2 className="panel-title">Shortcuts</h2>
            <p className="mt-2 text-[0.82rem] leading-relaxed text-slate-600">
              Once installed, long-press (Android) or right-click (desktop) the app icon to jump straight to the image
              tools, PDF tools, image compressor, PDF merge, word counter, QR generator, JSON formatter or calculators.
            </p>
          </div>

          <Link
            to="/"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-[0.85rem] font-semibold text-ink-900 transition-colors hover:border-gold-300"
          >
            Browse all 208 tools
          </Link>
        </aside>
      </div>
    </div>
  )
}
