import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Search, X, ChevronDown, ShieldCheck } from 'lucide-react'
import { CATEGORIES } from '../../data/site'
import { TOOLS, toolsByCategory } from '../../data/tools'
import { Icon } from '../ui/Icon'
import { SearchDialog } from './SearchDialog'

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
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Pak-Tel Digital Tools home">
            <picture>
              <source srcSet="/logo-mark.webp" type="image/webp" />
              <img
                src="/logo-mark.png"
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 object-contain"
                aria-hidden="true"
              />
            </picture>
            <span className="hidden leading-tight sm:block">
              <span className="block text-[15px] font-bold tracking-tight text-slate-900">Pak-Tel</span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Digital Tools
              </span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="ml-4 hidden items-center gap-1 lg:flex">
            <div
              className="relative"
              onMouseEnter={() => setToolsOpen(true)}
              onMouseLeave={() => setToolsOpen(false)}
            >
              <button
                onClick={() => setToolsOpen((v) => !v)}
                aria-expanded={toolsOpen}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                All tools <ChevronDown className={`h-4 w-4 transition-transform ${toolsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {toolsOpen && (
                <div className="absolute left-0 top-full w-[780px] pt-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/10">
                    <div className="grid grid-cols-3 gap-3">
                      {CATEGORIES.map((cat) => {
                        const tools = toolsByCategory(cat.slug)
                        return (
                          <div key={cat.slug} className="rounded-xl p-2 transition-colors hover:bg-slate-50">
                            <Link to={cat.href} className="flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-blue-700">
                              <span className="grid h-7 w-7 place-items-center rounded-lg bg-slate-900 text-white">
                                <Icon name={cat.icon} className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1 truncate">{cat.name}</span>
                              <span className="text-xs font-medium text-slate-400">{tools.length}</span>
                            </Link>
                            <ul className="mt-1.5 space-y-0.5 pl-9">
                              {tools.slice(0, 4).map((tool) => (
                                <li key={tool.slug}>
                                  <Link to={tool.path} className="block truncate rounded-md py-0.5 text-[13px] text-slate-600 hover:text-blue-700">
                                    {tool.name.replace(' Converter', '').replace(' Calculator', '')}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )
                      })}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <Link to="/guides/" className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-700">
                        <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Guides & privacy explainers
                      </Link>
                      <span className="text-xs text-slate-400">{TOOLS.length} tools · all free</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {['image-tools', 'pdf-tools', 'text-tools', 'calculators'].map((slug) => {
              const cat = CATEGORIES.find((c) => c.slug === slug)!
              return (
                <NavLink
                  key={cat.slug}
                  to={cat.href}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {cat.name.replace(' Tools', '')}
                </NavLink>
              )
            })}
            <NavLink
              to="/pk/"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              Pakistan
            </NavLink>
            <NavLink
              to="/guides/"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              Guides
            </NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 shadow-sm hover:border-slate-300 hover:text-slate-700"
              aria-label="Search tools (Ctrl+K)"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Search tools</span>
              <kbd className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 md:inline">
                Ctrl K
              </kbd>
            </button>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-xl p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white lg:hidden">
            <nav aria-label="Mobile navigation" className="mx-auto max-h-[70vh] max-w-6xl overflow-y-auto px-4 py-4">
              {CATEGORIES.map((cat) => (
                <div key={cat.slug} className="border-b border-slate-100 py-3 last:border-0">
                  <Link to={cat.href} className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Icon name={cat.icon} className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    {cat.name}
                  </Link>
                  <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 pl-6">
                    {toolsByCategory(cat.slug).slice(0, 6).map((tool) => (
                      <li key={tool.slug}>
                        <Link to={tool.path} className="block py-1 text-[13px] text-slate-600">
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {toolsByCategory(cat.slug).length > 6 && (
                    <Link to={cat.href} className="mt-1.5 inline-flex pl-6 text-xs font-semibold text-blue-700">
                      View all {toolsByCategory(cat.slug).length} {cat.name.toLowerCase()} →
                    </Link>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap gap-4 py-3 text-sm font-semibold text-slate-700">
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
