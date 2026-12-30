import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Search, X, ChevronDown, ShieldCheck } from 'lucide-react'
import { CATEGORIES } from '../../data/site'
import { TOOLS, toolsByCategory } from '../../data/tools'
import { Icon } from '../ui/Icon'
import { SearchDialog } from './SearchDialog'
import { InstallButton } from '../pwa/PwaUI'

const PRIMARY = ['image-tools', 'pdf-tools', 'text-tools', 'calculators'] as const

export function Header() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    setToolsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') setToolsOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `relative rounded-lg px-3 py-2 text-[0.86rem] font-medium transition-colors ${
      isActive ? 'bg-sand-100 text-ink-900' : 'text-ink-700 hover:bg-sand-100/80 hover:text-ink-900'
    }`

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b border-sand-200 bg-sand-50/85 backdrop-blur-xl">
        <div className="shell flex h-[4.25rem] items-center gap-3">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Pak-Tel Digital Tools home">
            <picture>
              <source srcSet="/logo-mark.webp" type="image/webp" />
              <img
                src="/logo-mark.png"
                alt=""
                width={34}
                height={34}
                className="h-[34px] w-[34px] shrink-0 object-contain"
                aria-hidden="true"
              />
            </picture>
            <span className="hidden leading-tight sm:block">
              <span className="block text-[0.95rem] font-extrabold tracking-tight text-ink-900 [font-family:var(--font-display)]">
                Pak-Tel
              </span>
              <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Digital Tools
              </span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="ml-3 hidden items-center gap-0.5 lg:flex">
            <div
              className="relative"
              onMouseEnter={() => setToolsOpen(true)}
              onMouseLeave={() => setToolsOpen(false)}
            >
              <button
                onClick={() => setToolsOpen((v) => !v)}
                aria-expanded={toolsOpen}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-[0.86rem] font-medium text-ink-700 transition-colors hover:bg-sand-100/80 hover:text-ink-900"
              >
                All tools
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${toolsOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {toolsOpen && (
                <div className="absolute left-0 top-full w-[820px] pt-3">
                  <div className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_30px_60px_-30px_rgba(10,22,38,0.4)]">
                    <div className="grid grid-cols-3 gap-1 p-3">
                      {CATEGORIES.map((cat) => {
                        const tools = toolsByCategory(cat.slug)
                        return (
                          <div
                            key={cat.slug}
                            className="rounded-xl p-2.5 transition-colors hover:bg-sand-50"
                          >
                            <Link
                              to={cat.href}
                              className="flex items-center gap-2 text-[0.86rem] font-bold text-ink-900"
                            >
                              <span className="tile-ink h-7 w-7 rounded-md">
                                <Icon name={cat.icon} className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1 truncate">{cat.name}</span>
                              <span className="text-[0.7rem] font-semibold text-gold-700">{tools.length}</span>
                            </Link>
                            <ul className="mt-2 space-y-0.5 pl-[2.1rem]">
                              {tools.slice(0, 4).map((tool) => (
                                <li key={tool.slug}>
                                  <Link
                                    to={tool.path}
                                    className="block truncate rounded py-0.5 text-[0.8rem] text-slate-600 transition-colors hover:text-gold-700"
                                  >
                                    {tool.name.replace(' Converter', '').replace(' Calculator', '')}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-sand-200 bg-sand-50 px-4 py-2.5">
                      <Link
                        to="/guides/"
                        className="flex items-center gap-2 text-[0.8rem] font-semibold text-ink-800 hover:text-gold-700"
                      >
                        <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Guides & privacy explainers
                      </Link>
                      <span className="text-[0.72rem] font-medium text-slate-500">
                        {TOOLS.length} tools · all free · nothing uploaded
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {PRIMARY.map((slug) => {
              const cat = CATEGORIES.find((c) => c.slug === slug)!
              return (
                <NavLink key={cat.slug} to={cat.href} className={navLink}>
                  {cat.name.replace(' Tools', '')}
                </NavLink>
              )
            })}
            <NavLink to="/pk/" className={navLink}>
              Pakistan
            </NavLink>
            <NavLink to="/guides/" className={navLink}>
              Guides
            </NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <InstallButton className="hidden md:inline-flex" />
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-full border border-sand-300 bg-white px-3.5 py-2 text-[0.82rem] font-medium text-slate-500 shadow-[0_1px_2px_rgba(10,22,38,0.05)] transition-colors hover:border-gold-400 hover:text-ink-800"
              aria-label="Search tools (Ctrl+K)"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Search tools</span>
              <kbd className="hidden rounded border border-sand-200 bg-sand-50 px-1.5 py-0.5 text-[0.62rem] font-semibold text-slate-500 md:inline">
                Ctrl K
              </kbd>
            </button>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-xl p-2 text-ink-800 transition-colors hover:bg-sand-100 lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-sand-200 bg-white lg:hidden">
            <nav aria-label="Mobile navigation" className="shell max-h-[70vh] overflow-y-auto py-4">
              {CATEGORIES.map((cat) => (
                <div key={cat.slug} className="border-b border-sand-200 py-3 last:border-0">
                  <Link to={cat.href} className="flex items-center gap-2 text-sm font-bold text-ink-900">
                    <span className="tile-ink h-6 w-6 rounded-md">
                      <Icon name={cat.icon} className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {cat.name}
                    <span className="ml-auto text-[0.7rem] font-semibold text-gold-700">
                      {toolsByCategory(cat.slug).length}
                    </span>
                  </Link>
                  <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 pl-8">
                    {toolsByCategory(cat.slug)
                      .slice(0, 6)
                      .map((tool) => (
                        <li key={tool.slug}>
                          <Link to={tool.path} className="block py-1 text-[0.8rem] text-slate-600">
                            {tool.name}
                          </Link>
                        </li>
                      ))}
                  </ul>
                  {toolsByCategory(cat.slug).length > 6 && (
                    <Link to={cat.href} className="mt-1.5 inline-flex pl-8 text-xs font-semibold text-gold-700">
                      View all {toolsByCategory(cat.slug).length} →
                    </Link>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap gap-4 py-3 text-sm font-semibold text-ink-800">
                <Link to="/app/">Install app</Link>
                <Link to="/guides/">Guides</Link>
                <Link to="/about/">About</Link>
                <Link to="/contact/">Contact</Link>
                <Link to="/privacy-policy/">Privacy</Link>
              </div>
            </nav>
          </div>
        )}
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
