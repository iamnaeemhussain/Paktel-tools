import { Link } from 'react-router-dom'
import { Mail, ShieldCheck } from 'lucide-react'
import { CATEGORIES, SITE } from '../../data/site'
import { TOOLS } from '../../data/tools'

export function Footer() {
  const popular = TOOLS.filter((t) => t.popular).slice(0, 6)
  const year = new Date().getFullYear()
  const link = 'text-[0.85rem] text-slate-400 transition-colors hover:text-gold-300'
  const heading = 'text-[0.7rem] font-bold uppercase tracking-[0.16em] text-gold-400'

  return (
    <footer className="relative mt-24 bg-ink-950 text-slate-400">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold-600/60 to-transparent" />
      <div className="shell py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1.3fr_0.8fr_0.9fr]">
          <div>
            <Link to="/" className="inline-block" aria-label="Pak-Tel Digital Tools — home">
              <picture>
                <source srcSet="/logo.webp" type="image/webp" />
                <img
                  src="/logo.png"
                  alt="Pak-Tel Digital Tools"
                  width={120}
                  height={128}
                  className="h-[128px] w-[120px] object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </Link>
            <p className="mt-4 max-w-xs text-[0.85rem] leading-relaxed">
              {TOOLS.length} free tools for everyday digital life. Every file is processed in your browser — nothing is
              uploaded to our servers.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-800/50 bg-emerald-950/40 px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Privacy-first by design
            </p>
            <a
              href={`mailto:${SITE.email}`}
              className="mt-5 flex items-center gap-2 text-[0.85rem] text-slate-300 transition-colors hover:text-white"
            >
              <Mail className="h-4 w-4" aria-hidden="true" /> {SITE.email}
            </a>
          </div>

          <nav aria-labelledby="footer-tools">
            <h2 id="footer-tools" className={heading}>
              Tools
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link to={cat.href} className={link}>
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-popular">
            <h2 id="footer-popular" className={heading}>
              Popular
            </h2>
            <ul className="mt-3 space-y-2">
              {popular.map((tool) => (
                <li key={tool.slug}>
                  <Link to={tool.path} className={link}>
                    {tool.name.replace(' Converter', '')}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-company">
            <h2 id="footer-company" className={heading}>
              Company & legal
            </h2>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/about/" className={link}>
                  About us
                </Link>
              </li>
              <li>
                <Link to="/contact/" className={link}>
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/guides/" className={link}>
                  Guides
                </Link>
              </li>
              <li>
                <Link to="/app/" className={link}>
                  Install the app
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy/" className={link}>
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link to="/terms-of-use/" className={link}>
                  Terms of use
                </Link>
              </li>
              <li>
                <Link to="/disclaimer/" className={link}>
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy/" className={link}>
                  Cookie policy
                </Link>
              </li>
              <li>
                <a href="/sitemap.xml" className={link}>
                  Sitemap
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-[0.72rem] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Pak-Tel Digital Tools. All rights reserved. Not affiliated with any telecommunications operator.
          </p>
          <p>Made for people who value their privacy.</p>
        </div>
      </div>
    </footer>
  )
}
