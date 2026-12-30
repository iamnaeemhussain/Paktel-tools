import { Link } from 'react-router-dom'
import { Clock, ArrowRight } from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { GUIDES } from '../../data/guides'
import { getTool } from '../../data/tools'

export function GuidesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6">
      <Breadcrumbs items={[{ label: 'Guides' }]} />
      <header className="mt-4 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Guides</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Practical how-tos for everyday digital tasks
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-600">
          Short, specific explanations of the problems these tools solve — why HEIC files break, how to hit a 50 KB
          upload limit without wrecking a photo, and what actually makes a PDF smaller.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((guide) => {
          const tool = guide.toolSlug ? getTool(guide.toolSlug) : null
          return (
            <article key={guide.slug} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-md">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {guide.readMinutes} min read
                <span aria-hidden="true">·</span>
                <span>Updated {new Date(guide.updated).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span>
              </div>
              <h2 className="mt-2 font-semibold leading-snug text-slate-900">
                <Link to={`/guides/${guide.slug}/`} className="hover:text-blue-800">
                  {guide.title}
                </Link>
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{guide.excerpt}</p>
              {tool && (
                <Link to={tool.path} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
                  Open the {tool.name.toLowerCase()} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
