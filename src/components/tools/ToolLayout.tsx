import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, ShieldCheck, Clock } from 'lucide-react'
import { Breadcrumbs } from '../ui/Breadcrumbs'
import { FAQList, type QA } from '../ui/FAQ'
import { PrivacyNote } from './PrivacyNote'
import { AdSlot } from '../ads/AdSlot'
import { getTool, TOOLS, categoryPath } from '../../data/tools'
import { CATEGORIES } from '../../data/site'
import { GUIDES } from '../../data/guides'
import { Icon } from '../ui/Icon'

export function ToolLayout({
  slug,
  steps,
  content,
  faqs,
  related,
  children,
  showPrivacy = true,
}: {
  slug: string
  steps: string[]
  content: ReactNode
  faqs: QA[]
  related?: string[]
  children: ReactNode
  showPrivacy?: boolean
}) {
  const tool = getTool(slug)
  if (!tool) return null
  const category = CATEGORIES.find((c) => c.slug === tool.category)!
  const relatedTools = (related ?? TOOLS.filter((t) => t.category === tool.category && t.slug !== slug).map((t) => t.slug).slice(0, 4))
    .map((s) => getTool(s))
    .filter(Boolean)
  const guideLinks = GUIDES.filter((g) => g.toolSlug === slug)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6">
      <Breadcrumbs
        items={[{ label: category.name, href: categoryPath(tool.category) }, { label: tool.name }]}
      />

      <header className="mt-4 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={categoryPath(tool.category)}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white uppercase hover:bg-slate-800"
          >
            <Icon name={tool.icon} className="h-3 w-3" aria-hidden="true" />
            {category.name}
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Runs in your browser
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            Free · no sign-up
          </span>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{tool.name}</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">{tool.description}</p>
      </header>

      <div className="surface mt-6 overflow-hidden rounded-3xl border border-slate-200 sm:p-6">
        <div className="p-4 sm:p-0">
          {children}
          {showPrivacy && <PrivacyNote />}
        </div>
      </div>

      <AdSlot slotId={`tool-${tool.slug}`} />

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <section aria-labelledby="how-to" className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 id="how-to" className="text-xl font-bold text-slate-900">
              How to use the {tool.name.toLowerCase()}
            </h2>
            <ol className="mt-4 space-y-3">
              {steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-slate-600">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <article className="prose-tool mt-8">
            {content}
          </article>

          <FAQList items={faqs} />
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Related tools</h2>
            <ul className="mt-3 space-y-1">
              {relatedTools.map((t) => (
                <li key={t!.slug}>
                  <Link
                    to={t!.path}
                    className="group flex items-start gap-2 rounded-lg px-2 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-blue-800"
                  >
                    <Icon name={t!.icon} className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-600" aria-hidden="true" />
                    <span className="font-medium">{t!.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to={categoryPath(tool.category)}
                  className="mt-1 inline-flex items-center gap-1 px-2 text-sm font-semibold text-blue-700 hover:underline"
                >
                  All {category.name.toLowerCase()} <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {guideLinks.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Related guides</h2>
              <ul className="mt-3 space-y-2">
                {guideLinks.map((g) => (
                  <li key={g.slug}>
                    <Link to={`/guides/${g.slug}/`} className="text-sm font-medium text-slate-700 hover:text-blue-800 hover:underline">
                      {g.title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" aria-hidden="true" /> {g.readMinutes} min read
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm">
            <h2 className="flex items-center gap-2 font-bold text-slate-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Privacy first
            </h2>
            <p className="mt-2 leading-relaxed text-slate-600">
              This tool runs entirely on your device. Read the{' '}
              <Link to="/privacy-policy/" className="font-medium text-blue-700 hover:underline">
                privacy policy
              </Link>{' '}
              or our guide to{' '}
              <Link to="/guides/browser-based-conversion-privacy/" className="font-medium text-blue-700 hover:underline">
                verifying local processing
              </Link>
              .
            </p>
          </div>

          <AdSlot slotId={`tool-side-${tool.slug}`} />
        </aside>
      </div>
    </div>
  )
}
