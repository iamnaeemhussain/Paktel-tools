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
}: {
  title: string
  subtitle?: string
  children: ReactNode
  moreHref?: string
  moreLabel?: string
  id?: string
}) {
  return (
    <section className="mt-14" id={id} aria-labelledby={id ? `${id}-heading` : undefined}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={id ? `${id}-heading` : undefined} className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h2>
          {subtitle && <p className="mt-1.5 max-w-2xl text-slate-600">{subtitle}</p>}
        </div>
        {moreHref && (
          <Link
            to={moreHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline"
          >
            {moreLabel ?? 'View all'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}
