import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight, Clock, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../ui/Breadcrumbs'
import { FAQList, type QA } from '../ui/FAQ'
import { AdSlot } from '../ads/AdSlot'
import { getTool, TOOLS, categoryPath } from '../../data/tools'
import { CATEGORIES } from '../../data/site'
import { GUIDES } from '../../data/guides'
import { Icon } from '../ui/Icon'
import { OfflineStatusCard } from '../pwa/OfflineStatusCard'

export function ToolLayout({
  slug,
  steps,
  stepNote,
  content,
  faqs,
  related,
  children,
}: {
  slug: string
  steps: string[]
  stepNote?: string
  content: ReactNode
  faqs: QA[]
  related?: string[]
  children: ReactNode
  showPrivacy?: boolean
}) {
  const tool = getTool(slug)
  if (!tool) return null
  const category = CATEGORIES.find((c) => c.slug === tool.category)!
  const relatedTools = (related ??
    TOOLS.filter((t) => t.category === tool.category && t.slug !== slug)
      .map((t) => t.slug)
      .slice(0, 4))
    .map((s) => getTool(s))
    .filter(Boolean)
  const guideLinks = GUIDES.filter((g) => g.toolSlug === slug)

  return (
    <div className="page">
      <div className="shell pt-5">
        <Breadcrumbs items={[{ label: category.name, href: categoryPath(tool.category) }, { label: tool.name }]} />
      </div>

      <div className="shell mt-5">
        <header className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Link to={categoryPath(tool.category)} className="chip chip-gold">
              <Icon name={tool.icon} aria-hidden="true" />
              {category.name}
            </Link>
            <span className="chip chip-mint">
              <ShieldCheck aria-hidden="true" /> Nothing uploaded
            </span>
            <span className="chip">Free · no sign-up</span>
          </div>
          <h1 className="h-display mt-4 text-[2.1rem] text-ink-900 sm:text-[2.7rem]">{tool.name}</h1>
          <p className="mt-3 text-[1.02rem] leading-relaxed text-slate-600">{tool.description}</p>
        </header>
      </div>

      <div className="shell mt-7">
        <div className="workbench">
          <div className="workbench-bar">
            <div className="flex items-center gap-2.5">
              <span className="tile-ink h-8 w-8 rounded-lg">
                <Icon name={tool.icon} className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-ink-800">Workspace</span>
            </div>
            <span className="chip chip-mint hidden sm:inline-flex">
              <ShieldCheck aria-hidden="true" /> Runs on this device
            </span>
          </div>
          <div className="workbench-body">{children}</div>
        </div>
      </div>

      <AdSlot slotId={`tool-${tool.slug}`} />

      <div className="shell mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <section aria-labelledby="how-to" className="surface p-6 sm:p-7">
            <p className="eyebrow">Step by step</p>
            <h2 id="how-to" className="section-title mt-2 text-[1.35rem]">
              How to use the {tool.name.toLowerCase()}
            </h2>
            <ol className="mt-5 space-y-4">
              {steps.map((step, i) => (
                <li key={i} className="flex gap-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-gold-300 bg-gold-50 text-[0.75rem] font-bold text-gold-700">
                    {i + 1}
                  </span>
                  <span className="text-[0.92rem] leading-relaxed text-slate-600">{step}</span>
                </li>
              ))}
            </ol>
            {stepNote && (
              <p className="mt-5 rounded-xl border border-sand-200 bg-sand-50 px-4 py-3 text-[0.85rem] leading-relaxed text-slate-600">
                {stepNote}
              </p>
            )}
          </section>

          <article className="prose-tool mt-10">{content}</article>

          <FAQList items={faqs} />
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-[5.5rem]">
          <div className="surface p-5">
            <h2 className="panel-title">Related tools</h2>
            <ul className="mt-3 space-y-0.5">
              {relatedTools.map((t) => (
                <li key={t!.slug}>
                  <Link
                    to={t!.path}
                    className="group flex items-start gap-2.5 rounded-lg px-2 py-2 text-[0.86rem] text-ink-800 transition-colors hover:bg-sand-50 hover:text-gold-700"
                  >
                    <Icon name={t!.icon} className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    <span className="font-medium">{t!.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to={categoryPath(tool.category)}
                  className="mt-1 inline-flex items-center gap-1 px-2 text-[0.84rem] font-semibold text-ink-800 hover:text-gold-700"
                >
                  All {category.name.toLowerCase()} <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {guideLinks.length > 0 && (
            <div className="surface p-5">
              <h2 className="panel-title">Related guides</h2>
              <ul className="mt-3 space-y-3">
                {guideLinks.map((g) => (
                  <li key={g.slug}>
                    <Link
                      to={`/guides/${g.slug}/`}
                      className="text-[0.86rem] font-semibold text-ink-800 hover:text-gold-700"
                    >
                      {g.title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1 text-[0.72rem] text-slate-500">
                      <Clock className="h-3 w-3" aria-hidden="true" /> {g.readMinutes} min read
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <OfflineStatusCard />

          <div className="rounded-2xl border border-ink-900 bg-ink-950 p-5 text-[0.85rem] text-slate-300">
            <h2 className="flex items-center gap-2 font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Privacy first
            </h2>
            <p className="mt-2 leading-relaxed">
              This tool runs entirely on your device. Read the{' '}
              <Link to="/privacy-policy/" className="font-medium text-gold-300 underline underline-offset-2">
                privacy policy
              </Link>{' '}
              or our guide to{' '}
              <Link
                to="/guides/browser-based-conversion-privacy/"
                className="font-medium text-gold-300 underline underline-offset-2"
              >
                verifying local processing
              </Link>
              .
            </p>
          </div>

          <Link
            to={categoryPath(tool.category)}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-[0.85rem] font-semibold text-ink-900 transition-colors hover:border-gold-300"
          >
            Explore all {category.name.toLowerCase()}
            <ArrowRight className="h-4 w-4 text-gold-600 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>

          <AdSlot slotId={`tool-side-${tool.slug}`} />
        </aside>
      </div>
    </div>
  )
}
