import { Link } from 'react-router-dom'
import { Clock, ArrowRight } from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { GUIDES } from '../../data/guides'
import { getTool } from '../../data/tools'

export function GuidesPage() {
  return (
    <div className="page">
      <div className="shell pt-5">
        <Breadcrumbs items={[{ label: 'Guides' }]} />
      </div>

      <div className="shell mt-5">
        <header className="max-w-3xl">
          <p className="eyebrow">Guides</p>
          <h1 className="h-display mt-3 text-[2.1rem] text-ink-900 sm:text-[2.7rem]">
            Practical how-tos for everyday digital tasks
          </h1>
          <p className="mt-3 text-[1.02rem] leading-relaxed text-slate-600">
            Short, specific explanations of the problems these tools solve — why HEIC files break, how to hit a 50 KB
            upload limit without wrecking a photo, and what actually makes a PDF smaller.
          </p>
        </header>
      </div>

      <div className="shell mt-9">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((guide) => {
            const tool = guide.toolSlug ? getTool(guide.toolSlug) : null
            return (
              <article
                key={guide.slug}
                className="card-hover flex h-full flex-col rounded-2xl border border-sand-200 bg-white p-5"
              >
                <div className="flex items-center gap-2 text-[0.7rem] font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {guide.readMinutes} min read
                  <span aria-hidden="true">·</span>
                  <span>
                    Updated{' '}
                    {new Date(guide.updated).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <h2 className="mt-2.5 font-semibold leading-snug text-ink-900">
                  <Link to={`/guides/${guide.slug}/`} className="transition-colors hover:text-gold-700">
                    {guide.title}
                  </Link>
                </h2>
                <p className="mt-2 flex-1 text-[0.86rem] leading-relaxed text-slate-600">{guide.excerpt}</p>
                {tool && (
                  <Link
                    to={tool.path}
                    className="mt-4 inline-flex items-center gap-1 text-[0.82rem] font-semibold text-ink-800 transition-colors hover:text-gold-700"
                  >
                    Open the {tool.name.toLowerCase()}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </div>
  )
}
