import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { Seo } from '../seo/Seo'
import { ConsentBanner } from '../consent/ConsentBanner'
import { PwaProvider } from '../../lib/pwa'
import { OfflineBanner, UpdateToast } from '../pwa/PwaUI'

export function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  return (
    <PwaProvider>
      <div className="flex min-h-screen flex-col">
        <Seo />
        <Header />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <ConsentBanner />
        <OfflineBanner />
        <UpdateToast />
      </div>
    </PwaProvider>
  )
}
