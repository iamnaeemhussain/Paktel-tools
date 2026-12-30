import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Icon } from './Icon'
import type { ToolMeta } from '../../data/tools'
import { CATEGORIES } from '../../data/site'

export function ToolCard({ tool, compact = false }: { tool: ToolMeta; compact?: boolean }) {
  const category = CATEGORIES.find((c) => c.slug === tool.category)
  return (
    <Link
      to={tool.path}
      className="group relative flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_12px_28px_-12px_rgba(37,99,235,0.30)]"
    >
      <div className="flex items-start justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-50 text-blue-700 ring-1 ring-slate-200/70 transition-colors group-hover:bg-blue-50 group-hover:text-blue-700 group-hover:ring-blue-200">
          <Icon name={tool.icon} className="h-5 w-5" aria-hidden="true" />
        </span>
        <ArrowRight
          className="h-4 w-4 translate-x-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-blue-600"
          aria-hidden="true"
        />
      </div>
      <div>
        <h3 className="font-semibold leading-snug text-slate-900 group-hover:text-blue-800">{tool.name}</h3>
        {!compact && <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{tool.description}</p>}
      </div>
      {category && (
        <span className="mt-auto text-xs font-medium uppercase tracking-wide text-slate-400">{category.name}</span>
      )}
    </Link>
  )
}
