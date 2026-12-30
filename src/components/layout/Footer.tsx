import { Link } from 'react-router-dom'
import { Mail, ShieldCheck } from 'lucide-react'
import { CATEGORIES, SITE } from '../../data/site'
import { TOOLS } from '../../data/tools'

export function Footer() {
  const popular = TOOLS.filter((t) => t.popular).slice(0, 6)
  return (
    <footer className="mt-20 border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="inline-block" aria-label="Pak-Tel Digital Tools — home">
              <picture>
                <source srcSet="/logo.webp" type="image/webp" />
                <img
                  src="/logo.png"
                  alt="Pak-Tel Digital Tools"
                  width={132}
                  height={140}
                  className="h-[140px] w-[132px] object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">
              Free tools for everyday digital life. Every file is processed in your browser — nothing is uploaded to our
              servers.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-800/60 bg-emerald-950/40 px-2.5 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Privacy-first by design
            </p>
            <a
              href={`mailto:${SITE.email}`}
              className="mt-5 flex items-center gap-2 text-sm text-slate-300 hover:text-white"
            >
              <Mail className="h-4 w-4" aria-hidden="true" /> {SITE.email}
            </a>
          </div>

          <nav aria-labelledby="footer-tools">
            <h2 id="footer-tools" className="text-sm font-semibold uppercase tracking-wide text-white">
              Tools
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link to={cat.href} className="hover:text-white">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-popular">
            <h2 id="footer-popular" className="text-sm font-semibold uppercase tracking-wide text-white">
              Popular
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {popular.map((tool) => (
                <li key={tool.slug}>
                  <Link to={tool.path} className="hover:text-white">
                    {tool.name.replace(' Converter', '')}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-company">
            <h2 id="footer-company" className="text-sm font-semibold uppercase tracking-wide text-white">
              Company & legal
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/about/" className="hover:text-white">
                  About us
                </Link>
              </li>
              <li>
                <Link to="/contact/" className="hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/guides/" className="hover:text-white">
                  Guides
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy/" className="hover:text-white">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link to="/terms-of-use/" className="hover:text-white">
                  Terms of use
                </Link>
              </li>
              <li>
                <Link to="/disclaimer/" className="hover:text-white">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy/" className="hover:text-white">
                  Cookie policy
                </Link>
              </li>
              <li>
                <a href="/sitemap.xml" className="hover:text-white">
                  Sitemap
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-800 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Pak-Tel Digital Tools. All rights reserved. Not affiliated with any
            telecommunications operator.
          </p>
          <p className="text-slate-500">Made for people who value their privacy.</p>
        </div>
      </div>
    </footer>
  )
}
