import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export type PwaState = {
  /** Browser reports a connection. */
  online: boolean
  /** True for a moment after the connection comes back, so the UI can say so. */
  reconnected: boolean
  /** The install prompt is available (Chromium-based browsers, not iOS Safari). */
  canInstall: boolean
  /** Running from the installed app rather than a browser tab. */
  installed: boolean
  /** A new service worker is waiting to take over. */
  updateReady: boolean
  /** A service worker is controlling this page, i.e. offline caching is live. */
  offlineReady: boolean
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>
  applyUpdate: () => void
  dismissUpdate: () => void
}

const PwaContext = createContext<PwaState | null>(null)

let reloading = false

/** Registered once from main.tsx; safe to call on every load. */
export function registerServiceWorker() {
  if (typeof window === 'undefined') return
  if (!('serviceWorker' in navigator)) return
  if (import.meta.env.DEV) return

  const register = () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        const announce = () => window.dispatchEvent(new CustomEvent('paktel:update-ready'))
        if (registration.waiting && navigator.serviceWorker.controller) announce()
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing
          installing?.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) announce()
          })
        })
      })
      .catch(() => {
        /* a failed registration must never break the site */
      })
  }

  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return
    reloading = true
    window.location.reload()
  })
}

export async function requestUpdate() {
  const registration = await navigator.serviceWorker.getRegistration()
  registration?.waiting?.postMessage({ type: 'SKIP_WAITING' })
}

export function PwaProvider({ children }: { children: ReactNode }) {
  // Start as online so prerendered HTML and the first client render agree; the effect corrects it.
  const [online, setOnline] = useState(true)
  const [reconnected, setReconnected] = useState(false)
  const [canInstall, setCanInstall] = useState(false)
  const [installed, setInstalled] = useState(false)
  const [updateReady, setUpdateReady] = useState(false)
  const [offlineReady, setOfflineReady] = useState(false)
  const promptRef = useRef<InstallPromptEvent | null>(null)

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    setInstalled(Boolean(standalone))
    setOnline(navigator.onLine !== false)
    setOfflineReady(Boolean(navigator.serviceWorker?.controller))

    const onOnline = () => {
      setOnline(true)
      setReconnected(true)
      window.setTimeout(() => setReconnected(false), 4000)
    }
    const onOffline = () => setOnline(false)
    const onInstallPrompt = (event: Event) => {
      event.preventDefault()
      promptRef.current = event as InstallPromptEvent
      setCanInstall(true)
    }
    const onInstalled = () => {
      setInstalled(true)
      setCanInstall(false)
      promptRef.current = null
    }
    const onUpdate = () => setUpdateReady(true)

    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('beforeinstallprompt', onInstallPrompt)
    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('paktel:update-ready', onUpdate)

    // The first controller appears after the service worker activates.
    const onController = () => setOfflineReady(true)
    navigator.serviceWorker?.addEventListener('controllerchange', onController)

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('beforeinstallprompt', onInstallPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('paktel:update-ready', onUpdate)
      navigator.serviceWorker?.removeEventListener('controllerchange', onController)
    }
  }, [])

  const install = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const event = promptRef.current
    if (!event) return 'unavailable'
    await event.prompt()
    const choice = await event.userChoice
    if (choice.outcome === 'accepted') {
      setCanInstall(false)
      promptRef.current = null
    }
    return choice.outcome
  }, [])

  const applyUpdate = useCallback(() => {
    setUpdateReady(false)
    void requestUpdate()
  }, [])

  const dismissUpdate = useCallback(() => setUpdateReady(false), [])

  const value = useMemo<PwaState>(
    () => ({
      online,
      reconnected,
      canInstall,
      installed,
      updateReady,
      offlineReady,
      install,
      applyUpdate,
      dismissUpdate,
    }),
    [online, reconnected, canInstall, installed, updateReady, offlineReady, install, applyUpdate, dismissUpdate],
  )

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>
}

export function usePwa(): PwaState {
  const context = useContext(PwaContext)
  if (!context) throw new Error('usePwa must be used inside <PwaProvider>')
  return context
}

export type StorageInfo = {
  usage: number
  quota: number
  caches: number
  cacheNames: string[]
  supported: boolean
}

export async function getStorageInfo(): Promise<StorageInfo> {
  const info: StorageInfo = { usage: 0, quota: 0, caches: 0, cacheNames: [], supported: false }
  if (typeof navigator === 'undefined') return info
  if ('storage' in navigator && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate()
      info.usage = estimate.usage ?? 0
      info.quota = estimate.quota ?? 0
      info.supported = true
    } catch {
      /* estimate is not available in every browser */
    }
  }
  if ('caches' in window) {
    try {
      const names = await caches.keys()
      info.cacheNames = names.filter((name) => name.startsWith('pak-tel-'))
      info.caches = info.cacheNames.length
    } catch {
      /* ignore */
    }
  }
  return info
}

/** Deletes only this app's caches. Preferences such as the consent choice are untouched. */
export async function clearAppCaches(): Promise<number> {
  if (typeof caches === 'undefined') return 0
  const names = (await caches.keys()).filter((name) => name.startsWith('pak-tel-'))
  await Promise.all(names.map((name) => caches.delete(name)))
  return names.length
}
