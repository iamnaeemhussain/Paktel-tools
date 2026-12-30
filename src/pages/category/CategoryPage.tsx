import { Navigate, useParams } from 'react-router-dom'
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

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>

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
