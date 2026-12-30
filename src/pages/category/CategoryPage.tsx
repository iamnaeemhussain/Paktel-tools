import { useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Search, ShieldCheck } from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { ToolCard } from '../../components/ui/ToolCard'
import { FAQList } from '../../components/ui/FAQ'
import { PrivacyNote } from '../../components/tools/PrivacyNote'
import { AdSlot } from '../../components/ads/AdSlot'
import { Icon } from '../../components/ui/Icon'
import { CATEGORY_CONTENT } from '../../data/categoryContent'
import { CATEGORIES } from '../../data/site'
import { toolsByCategory } from '../../data/tools'
import { GUIDES } from '../../data/guides'

const GUIDE_MAP: Record<string, string[]> = {
  'image-tools': [
    'jpg-png-webp-which-format',
    'resize-images-for-websites',
    'how-to-convert-heic-to-jpg',
    'compress-image-to-100kb',
    'resize-image-to-50kb',
    'resize-photo-for-online-application',
  ],
  'pdf-tools': ['compress-pdf-without-losing-quality', 'combine-images-into-one-pdf', 'merge-pdf-files'],
  'text-tools': ['format-and-validate-json', 'base64-explained'],
  'developer-tools': ['format-and-validate-json', 'base64-explained'],
  calculators: ['calculate-percentages'],
  pk: [],
}

export function CategoryPage({ slug: slugProp }: { slug?: string }) {
  const { category = '' } = useParams()
  const slug = slugProp ?? (category === 'pk' ? 'pk' : category)
  const meta = CATEGORIES.find((c) => c.slug === slug)
  const content = CATEGORY_CONTENT[slug]
  const [query, setQuery] = useState('')
  const tools = useMemo(
    () => (meta ? toolsByCategory(slug as (typeof CATEGORIES)[number]['slug']) : []),
    [meta, slug],
  )
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return tools
    return tools.filter((tool) =>
      `${tool.name} ${tool.description} ${(tool.keywords ?? []).join(' ')}`.toLowerCase().includes(q),
    )
  }, [tools, query])

  if (!meta || !content) return <Navigate to="/404/" replace />
  const guides = (GUIDE_MAP[slug] ?? []).map((s) => GUIDES.find((g) => g.slug === s)!).filter(Boolean)
  const isFileCategory = slug === 'image-tools' || slug === 'pdf-tools'

  return (
    <div className="page">
      <div className="shell pt-5">
        <Breadcrumbs items={[{ label: meta.name }]} />
      </div>

      <div className="shell mt-5">
        <header className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-gold">
              <Icon name={meta.icon} aria-hidden="true" />
              {meta.name}
            </span>
            <span className="chip">{tools.length} tools</span>
            <span className="chip chip-mint">
              <ShieldCheck aria-hidden="true" /> Nothing uploaded
            </span>
          </div>
          <h1 className="h-display mt-4 text-[2.1rem] text-ink-900 sm:text-[2.7rem]">{content.h1}</h1>
          <p className="mt-3 text-[1.02rem] leading-relaxed text-slate-600">{content.lede}</p>
        </header>
        {isFileCategory && (
          <div className="mt-5 max-w-2xl">
            <PrivacyNote compact />
          </div>
        )}
      </div>

      <div className="shell mt-8">
        <div className="sticky top-[4.25rem] z-20 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white/90 px-4 py-3 shadow-[0_1px_2px_rgba(10,22,38,0.04)] backdrop-blur">
          <h2 className="text-[0.95rem] font-bold text-ink-900">
            {query ? `${filtered.length} of ${tools.length} tools` : `All ${tools.length} ${meta.name.toLowerCase()}`}
          </h2>
          <div className="relative w-full sm:w-72">
            <label htmlFor="category-filter" className="sr-only">
              Filter {meta.name.toLowerCase()}
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="category-filter"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${meta.name.toLowerCase()}…`}
              className="field py-1.5 pl-9 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-dashed border-sand-300 bg-white/60 p-10 text-center text-sm text-slate-600">
            No tool in this category matches “{query}”. Try a format name such as “webp”, or search all tools with Ctrl K.
          </p>
        )}
      </div>

      <div className="shell mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="prose-tool min-w-0">
          {content.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {content.sections.map((s) => (
            <section key={s.h2}>
              <h2>{s.h2}</h2>
              {s.body?.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {s.list && (
                <ul>
                  {s.list.map((li, i) => (
                    <li key={i}>{li}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>

        <aside className="h-fit space-y-4 lg:sticky lg:top-[5.5rem]">
          {guides.length > 0 && (
            <div className="surface p-5">
              <h2 className="panel-title">Related guides</h2>
              <ul className="mt-3 space-y-3">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link
                      to={`/guides/${g.slug}/`}
                      className="text-[0.86rem] font-semibold text-ink-800 hover:text-gold-700"
                    >
                      {g.title}
                    </Link>
                    <span className="mt-0.5 block text-[0.72rem] text-slate-500">{g.readMinutes} min read</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-ink-900 bg-ink-950 p-5 text-[0.85rem] text-slate-300">
            <h2 className="flex items-center gap-2 font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Private by default
            </h2>
            <p className="mt-2 leading-relaxed">
              None of these tools upload your files. Verify it yourself in your browser’s Network tab, or read the{' '}
              <Link to="/privacy-policy/" className="font-medium text-gold-300 underline underline-offset-2">
                privacy policy
              </Link>
              .
            </p>
          </div>

          <Link
            to="/"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-[0.85rem] font-semibold text-ink-900 transition-colors hover:border-gold-300"
          >
            Browse every category
            <ArrowRight className="h-4 w-4 text-gold-600 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </aside>
      </div>

      <div className="shell">
        <AdSlot slotId={`category-${slug}`} />
        <FAQList items={content.faqs} />
      </div>
    </div>
  )
}
