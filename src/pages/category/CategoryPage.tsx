import { useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Breadcrumbs } from '../../components/ui/Breadcrumbs'
import { ToolCard } from '../../components/ui/ToolCard'
import { FAQList } from '../../components/ui/FAQ'
import { PrivacyNote } from '../../components/tools/PrivacyNote'
import { AdSlot } from '../../components/ads/AdSlot'
import { CATEGORY_CONTENT } from '../../data/categoryContent'
import { CATEGORIES } from '../../data/site'
import { toolsByCategory } from '../../data/tools'
import { GUIDES } from '../../data/guides'
import { Link } from 'react-router-dom'

const GUIDE_MAP: Record<string, string[]> = {
  'image-tools': ['how-to-convert-heic-to-jpg', 'resize-image-to-50kb', 'resize-photo-for-online-application'],
  'pdf-tools': ['compress-pdf-without-losing-quality', 'combine-images-into-one-pdf', 'merge-pdf-files'],
  'text-tools': [],
  calculators: [],
  pk: [],
}

export function CategoryPage({ slug: slugProp }: { slug?: string }) {
  const { category = '' } = useParams()
  const slug = slugProp ?? (category === 'pk' ? 'pk' : category)
  const meta = CATEGORIES.find((c) => c.slug === slug)
  const content = CATEGORY_CONTENT[slug]
  if (!meta || !content) return <Navigate to="/404/" replace />
  const tools = toolsByCategory(slug as typeof CATEGORIES[number]['slug'])
  const guides = (GUIDE_MAP[slug] ?? []).map((s) => GUIDES.find((g) => g.slug === s)!).filter(Boolean)
  const isFileCategory = slug === 'image-tools' || slug === 'pdf-tools'
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return tools
    return tools.filter((tool) => `${tool.name} ${tool.description} ${(tool.keywords ?? []).join(' ')}`.toLowerCase().includes(q))
  }, [tools, query])

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6">
      <Breadcrumbs items={[{ label: meta.name }]} />

      <header className="mt-4 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{meta.name}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{content.h1}</h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-600">{content.lede}</p>
      </header>

      {isFileCategory && (
        <div className="mt-5 max-w-2xl">
          <PrivacyNote compact />
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          {query ? `${filtered.length} of ${tools.length} tools` : `${tools.length} tools`}
        </h2>
        <div className="relative w-full max-w-sm">
          <label htmlFor="category-filter" className="sr-only">Filter {meta.name.toLowerCase()}</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id="category-filter"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter ${meta.name.toLowerCase()}…`}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">
          No tool in this category matches “{query}”. Try a format name such as “webp”, or search all tools with Ctrl K.
        </p>
      )}

      <div className="prose-tool mt-10 max-w-3xl">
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
      </div>

      {guides.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-slate-900">Related guides</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link
                  to={`/guides/${g.slug}/`}
                  className="block h-full rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-800 hover:border-blue-200 hover:text-blue-800"
                >
                  {g.title}
                  <span className="mt-1 block text-xs font-normal text-slate-500">{g.readMinutes} min read</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AdSlot slotId={`category-${slug}`} />

      <FAQList items={content.faqs} />
    </div>
  )
}
