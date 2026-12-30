import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function Section({
  title,
  subtitle,
  children,
  moreHref,
  moreLabel,
  id,
  eyebrow,
  spacing = true,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  moreHref?: string
  moreLabel?: string
  id?: string
  eyebrow?: string
  spacing?: boolean
}) {
  return (
    <section className={spacing ? 'mt-16' : ''} id={id} aria-labelledby={id ? `${id}-heading` : undefined}>
      <div className="section-head">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 id={id ? `${id}-heading` : undefined} className="section-title mt-2">
            {title}
          </h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </div>
        {moreHref && (
          <Link
            to={moreHref}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink-800 transition-colors hover:text-gold-700"
          >
            {moreLabel ?? 'View all'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  )
}
