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
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-5 sm:px-6">
      <Breadcrumbs items={[{ label: crumb }]} />
      <header className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-600">{lede}</p>
        <p className="mt-2 text-xs text-slate-500">Last updated: {updated}</p>
      </header>
      <div className="prose-tool mt-6">{children}</div>
    </div>
  )
}
