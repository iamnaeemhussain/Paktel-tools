import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search, ShieldCheck, Zap, WifiOff, Gauge } from 'lucide-react'
import { TOOLS, toolsByCategory } from '../../data/tools'
import { CATEGORIES } from '../../data/site'
import { ToolCard } from '../../components/ui/ToolCard'
import { Section } from '../../components/ui/Section'
import { FAQList } from '../../components/ui/FAQ'
import { GUIDES } from '../../data/guides'
import { Icon } from '../../components/ui/Icon'
import { ButtonLink } from '../../components/ui/Button'

const HOME_FAQS = [
  {
    q: 'Are these tools really free?',
    a: 'Yes. Every tool on Pak-Tel Digital Tools is free to use with no account, no watermark, no trial period and no daily conversion limit. The site is supported by advertising rather than subscriptions.',
  },
  {
    q: 'Do you upload my files?',
    a: 'No. Files are read and processed inside your browser using the File API, Canvas, WebAssembly and JavaScript. They are never transmitted to our servers or to third-party conversion services. You can verify this yourself in your browser’s Network tab.',
  },
  {
    q: 'Is there a file size limit?',
    a: 'There is no server limit because nothing is uploaded. The practical limit is your device’s memory — typical phones handle batches of 20–40 photos, while PDF tools comfortably process documents of tens of megabytes.',
  },
  {
    q: 'Do the tools work on mobile?',
    a: 'Yes. Every tool is built mobile-first and works in current versions of Chrome, Safari, Firefox and Edge on phones, tablets and desktops. Large PDF jobs are simply faster on a computer.',
  },
  {
    q: 'Can I use the output commercially?',
    a: 'Yes. Files you process remain entirely yours. We claim no rights over your images, documents or text, and nothing you create here carries a watermark.',
  },
  {
    q: 'Why do some conversions lose quality?',
    a: 'JPG and WebP are lossy formats: they achieve their small size by discarding some detail. Where a target size cannot be reached without ruining the image, our tools tell you the achieved size instead of pretending otherwise.',
  },
]

export function HomePage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return TOOLS.filter((t) =>
      `${t.name} ${t.description} ${(t.keywords ?? []).join(' ')}`.toLowerCase().includes(q),
    ).slice(0, 6)
  }, [query])

  const popular = TOOLS.filter((t) => t.popular)

  return (
    <>
      <section className="hero-mesh hero-grid relative overflow-hidden">
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            100% browser-based · your files never leave your device
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Free tools for everyday <span className="text-gradient">digital life</span>.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
            Convert, resize, compress and merge files — plus text utilities and calculators. No sign-up, no uploads, no
            watermarks. Everything runs in your browser.
          </p>

          <form
            className="relative mt-8 max-w-xl"
            onSubmit={(e) => {
              e.preventDefault()
              if (matches[0]) navigate(matches[0].path)
            }}
            role="search"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search tools
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white p-1.5 shadow-xl shadow-black/20">
              <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                id="hero-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What do you want to do today?"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none"
                autoComplete="off"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Search
              </button>
            </div>
            {matches.length > 0 && (
              <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                {matches.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      to={tool.path}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50"
                      onClick={() => setQuery('')}
                    >
                      <Icon name={tool.icon} className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-slate-900">{tool.name}</span>
                        <span className="block truncate text-xs text-slate-500">{tool.description}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-400">Popular:</span>
            {['heic-to-jpg', 'image-resizer', 'pdf-compressor', 'merge-pdf', 'age-calculator'].map((slug) => {
              const tool = TOOLS.find((t) => t.slug === slug)!
              return (
                <Link
                  key={slug}
                  to={tool.path}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-slate-200 transition hover:border-white/30 hover:bg-white/10"
                >
                  {tool.name.replace(' Converter', '').replace(' Calculator', '')}
                </Link>
              )
            })}
          </div>

          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-4 text-sm sm:grid-cols-4">
            {[
              { k: String(TOOLS.length), v: 'working tools' },
              { k: '0', v: 'files uploaded' },
              { k: '0', v: 'accounts needed' },
              { k: '∞', v: 'free conversions' },
            ].map((s) => (
              <div key={s.v}>
                <dt className="text-2xl font-bold text-white">{s.k}</dt>
                <dd className="text-slate-400">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Section
          id="popular"
          title="Popular tools"
          subtitle="The tools visitors reach for most often — all free, all local."
          moreHref="/image-tools/"
          moreLabel="Browse all tools"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popular.slice(0, 8).map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </Section>

        <Section
          id="categories"
          title="Browse by category"
          subtitle="Eleven focused collections — every tool works the same way: your input stays in your browser."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const count = toolsByCategory(cat.slug).length
              return (
                <Link
                  key={cat.slug}
                  to={cat.href}
                  className="card-hover group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-900 text-white">
                    <Icon name={cat.icon} className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-baseline gap-2">
                      <span className="font-semibold text-slate-900 group-hover:text-blue-800">{cat.name}</span>
                      <span className="text-xs font-medium text-slate-400">{count}</span>
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600">{cat.blurb}</span>
                  </span>
                </Link>
              )
            })}
          </div>
        </Section>

        {CATEGORIES.map((cat) => {
          const tools = toolsByCategory(cat.slug)
          return (
            <Section
              key={cat.slug}
              id={cat.slug}
              title={cat.name}
              subtitle={cat.blurb}
              moreHref={cat.href}
              moreLabel={`All ${tools.length} ${cat.name.toLowerCase()}`}
            >
              <div className="mb-4 flex items-center gap-2 text-sm text-slate-500">
                <Icon name={cat.icon} className="h-4 w-4 text-blue-600" aria-hidden="true" />
                {tools.length} tools · {cat.slug === 'pk' ? 'Pakistan-specific, with sources' : 'runs entirely in your browser'}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tools.slice(0, 6).map((tool) => (
                  <ToolCard key={tool.slug} tool={tool} />
                ))}
              </div>
              {tools.length > 6 && (
                <Link to={cat.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
                  View all {tools.length} {cat.name.toLowerCase()} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </Section>
          )
        })}

        <Section id="why" title="Why use Pak-Tel Digital Tools?" subtitle="Fast, private and honest about what each tool can do.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: WifiOff,
                title: 'Nothing is uploaded',
                body: 'Files are processed by your own browser. No conversion server, no queue, no copy left behind.',
              },
              {
                icon: Zap,
                title: 'Instant and unlimited',
                body: 'No upload time and no daily quota. A 50-photo batch is limited only by your device.',
              },
              {
                icon: Gauge,
                title: 'Honest results',
                body: 'We show real before and after sizes, and tell you when a target is not achievable.',
              },
              {
                icon: ShieldCheck,
                title: 'No account, no tracking of content',
                body: 'No sign-up and no filenames in analytics. We never see what you process.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <section className="mt-14 overflow-hidden rounded-3xl bg-slate-950 p-8 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Browser-based privacy
              </p>
              <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">How we can promise your files stay private</h2>
              <p className="mt-3 leading-relaxed text-slate-300">
                Most “free online converters” upload your file to a server, convert it there and send it back. That copy
                lives on someone else’s disk, often for hours or longer.
              </p>
              <p className="mt-3 leading-relaxed text-slate-300">
                Pak-Tel tools use the File API, Canvas, WebAssembly and JavaScript libraries that run inside your browser
                tab. There is no upload endpoint, so there is nothing to retain.
              </p>
              <ButtonLink to="/guides/browser-based-conversion-privacy/" variant="secondary" size="md" className="mt-5">
                How to verify it in 60 seconds <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
            <ol className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
              {[
                'Open developer tools with F12 and switch to the Network tab.',
                'Add a file to any tool — no request should carry it.',
                'Run the conversion. Only page assets load, never your file.',
                'Everything happens in memory; closing the tab removes all traces.',
              ].map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Section
          id="guides"
          title="Helpful guides"
          subtitle="Practical explanations for the tasks these tools solve."
          moreHref="/guides/"
          moreLabel="All guides"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDES.slice(0, 3).map((guide) => (
              <Link
                key={guide.slug}
                to={`/guides/${guide.slug}/`}
                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">{guide.readMinutes} min read</span>
                <h3 className="mt-2 font-semibold leading-snug text-slate-900 group-hover:text-blue-800">{guide.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{guide.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700">
                  Read guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </Section>

        <FAQList items={HOME_FAQS} title="Frequently asked questions" />

        <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Ready to get something done?</h2>
          <p className="mx-auto mt-2 max-w-xl text-slate-600">
            Pick a tool and finish the job in seconds — no account, no upload, no cost.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <ButtonLink to="/heic-to-jpg/" size="lg">Convert HEIC to JPG</ButtonLink>
            <ButtonLink to="/pdf-compressor/" variant="secondary" size="lg">Compress a PDF</ButtonLink>
          </div>
        </section>
      </div>
    </>
  )
}
