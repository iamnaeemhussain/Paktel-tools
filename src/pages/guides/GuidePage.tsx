import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { getGuide, GUIDES } from '../../data/guides'
import { getTool, TOOLS } from '../../data/tools'
import { Icon } from '../../components/ui/Icon'
import { ButtonLink } from '../../components/ui/Button'
import { AdSlot } from '../../components/ads/AdSlot'

export function GuidePage() {
  const { slug = '' } = useParams()
  const guide = getGuide(slug)
  if (!guide) return <Navigate to="/404/" replace />
  const tool = guide.toolSlug ? getTool(guide.toolSlug) : null
  const more = GUIDES.filter((g) => g.slug !== slug).slice(0, 3)
  const relatedTools = TOOLS.filter((t) => t.slug !== guide.toolSlug).slice(0, 0)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6">
      <Breadcrumbs items={[{ label: 'Guides', href: '/guides/' }, { label: guide.title }]} />

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article>
          <header>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Guide</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{guide.title}</h1>
            <p className="mt-3 text-lg leading-relaxed text-slate-600">{guide.excerpt}</p>
            <p className="mt-3 flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {guide.readMinutes} min read
              </span>
              <span aria-hidden="true">·</span>
              <span>Last updated {new Date(guide.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </p>
          </header>

          <div className="prose-tool mt-6">
            {guide.intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {guide.sections.map((section) => (
              <section key={section.h2}>
                <h2>{section.h2}</h2>
                {section.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {section.list && (
                  <ul>
                    {section.list.map((li, i) => (
                      <li key={i}>{li}</li>
                    ))}
                  </ul>
                )}
                {section.note && (
                  <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">{section.note}</p>
                )}
              </section>
            ))}
          </div>

          {tool && (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon name={tool.icon} className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-semibold text-slate-900">Try it now: {tool.name}</h2>
                  <p className="mt-1 text-sm text-slate-600">{tool.description}</p>
                  <ButtonLink to={tool.path} size="sm" className="mt-3">
                    Open the tool <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </ButtonLink>
                </div>
              </div>
            </div>
          )}

          <AdSlot slotId="guide-inline" />

          <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <h2 className="flex items-center gap-2 font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Every tool works locally
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-emerald-900/80">
              None of these guides recommend uploading your files to a third-party server. See how to{' '}
              <Link to="/guides/browser-based-conversion-privacy/" className="font-medium underline">
                verify local processing
              </Link>{' '}
              in under a minute.
            </p>
          </div>
        </article>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">More guides</h2>
            <ul className="mt-3 space-y-3">
              {more.map((g) => (
                <li key={g.slug}>
                  <Link to={`/guides/${g.slug}/`} className="text-sm font-medium text-slate-700 hover:text-blue-800 hover:underline">
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/guides/" className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:underline">
              All guides →
            </Link>
          </div>
          {relatedTools.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Tools</h2>
              <ul className="mt-3 space-y-2">
                {relatedTools.map((t) => (
                  <li key={t.slug}>
                    <Link to={t.path} className="text-sm text-slate-700 hover:text-blue-800 hover:underline">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
