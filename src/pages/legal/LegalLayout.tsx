import type { ReactNode } from 'react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'

export function LegalLayout({
  title,
  lede,
  updated = '30 December 2026',
  children,
  crumb,
}: {
  title: string
  lede: string
  updated?: string
  children: ReactNode
  crumb: string
}) {
  return (
    <div className="page">
      <div className="shell max-w-3xl pt-5">
        <Breadcrumbs items={[{ label: crumb }]} />
        <header className="mt-5">
          <p className="eyebrow">Site information</p>
          <h1 className="h-display mt-3 text-[2.1rem] text-ink-900 sm:text-[2.5rem]">{title}</h1>
          <p className="mt-3 text-[1.02rem] leading-relaxed text-slate-600">{lede}</p>
          <p className="mt-3 text-xs text-slate-500">Last updated: {updated}</p>
        </header>
        <div className="prose-tool mt-8">{children}</div>
      </div>
    </div>
  )
}
