import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Icon } from './Icon'
import type { ToolMeta } from '../../data/tools'
import { CATEGORIES } from '../../data/site'

export function ToolCard({ tool, compact = false }: { tool: ToolMeta; compact?: boolean }) {
  const category = CATEGORIES.find((c) => c.slug === tool.category)
  return (
    <Link
      to={tool.path}
      className="card-hover group relative flex h-full flex-col gap-3 rounded-2xl border border-sand-200 bg-white p-5 shadow-[0_1px_2px_rgba(10,22,38,0.04)]"
    >
      <div className="flex items-start justify-between">
        <span className="tile-ink h-11 w-11">
          <Icon name={tool.icon} className="h-5 w-5" aria-hidden="true" />
        </span>
        <ArrowUpRight
          className="h-4 w-4 text-sand-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-600"
          aria-hidden="true"
        />
      </div>
      <div>
        <h3 className="font-semibold leading-snug text-ink-900 transition-colors group-hover:text-ink-700 [font-family:var(--font-display)]">
          {tool.name}
        </h3>
        {!compact && <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{tool.description}</p>}
      </div>
      {category && (
        <span className="mt-auto text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
          {category.name}
        </span>
      )}
    </Link>
  )
}
