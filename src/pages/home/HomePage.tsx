import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, Gauge, Search, ShieldCheck, WifiOff, Zap } from 'lucide-react'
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

const POPULAR_SLUGS = ['heic-to-jpg', 'image-resizer', 'pdf-compressor', 'merge-pdf', 'age-calculator']

export function HomePage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return TOOLS.filter((t) => `${t.name} ${t.description} ${(t.keywords ?? []).join(' ')}`.toLowerCase().includes(q)).slice(
      0,
      6,
    )
  }, [query])

  const popular = TOOLS.filter((t) => t.popular)

  return (
    <>
      <section className="hero hero-grid">
        <div className="shell relative pb-16 pt-14 sm:pb-20 sm:pt-20">
          <p className="chip chip-dark max-w-full whitespace-normal text-left">
            <ShieldCheck className="text-emerald-400" aria-hidden="true" />
            Browser-based · your files never leave your device
          </p>

          <h1 className="h-display mt-6 max-w-3xl text-[2.6rem] text-white sm:text-[3.4rem] lg:text-[4rem]">
            Free tools for everyday <span className="text-gradient">digital life</span>.
          </h1>
          <p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-slate-300">
            Convert, resize, compress and merge files — plus audio, video, text utilities and calculators.
            {TOOLS.length} tools, no sign-up, no uploads, no watermarks. Everything runs in your browser.
          </p>

          <form
            className="relative mt-9 max-w-2xl"
            onSubmit={(e) => {
              e.preventDefault()
              if (matches[0]) navigate(matches[0].path)
            }}
            role="search"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search tools
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-white/25 bg-white p-1.5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)]">
              <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                id="hero-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What do you want to do today?"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-ink-900 placeholder:text-slate-400 focus:outline-none"
                autoComplete="off"
              />
              <button type="submit" className="btn btn-gold shrink-0">
                Search
              </button>
            </div>
            {matches.length > 0 && (
              <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-2xl">
                {matches.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      to={tool.path}
                      className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-sand-50"
                      onClick={() => setQuery('')}
                    >
                      <Icon name={tool.icon} className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink-900">{tool.name}</span>
                        <span className="block truncate text-xs text-slate-500">{tool.description}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-slate-500">Popular</span>
            {POPULAR_SLUGS.map((slug) => {
              const tool = TOOLS.find((t) => t.slug === slug)!
              return (
                <Link key={slug} to={tool.path} className="chip chip-dark transition-colors hover:border-gold-400/70 hover:text-white">
                  {tool.name.replace(' Converter', '').replace(' Calculator', '')}
                </Link>
              )
            })}
          </div>

          <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-y-6 sm:grid-cols-4">
            {[
              { k: String(TOOLS.length), v: 'working tools' },
              { k: '0', v: 'files uploaded' },
              { k: '0', v: 'accounts needed' },
              { k: '∞', v: 'free conversions' },
            ].map((s, i) => (
              <div key={s.v} className={i > 0 ? 'sm:border-l sm:border-white/10 sm:pl-6' : ''}>
                <dt className="text-[1.9rem] font-extrabold leading-none text-gold-300 [font-family:var(--font-display)]">
                  {s.k}
                </dt>
                <dd className="mt-1.5 text-[0.8rem] text-slate-400">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hero-rule" />
      </section>

      <div className="shell">
        <Section
          id="categories"
          eyebrow="Explore"
          title="Browse by category"
          subtitle="Eleven focused collections. Every tool works the same way: your input stays in your browser."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const count = toolsByCategory(cat.slug).length
              return (
                <Link
                  key={cat.slug}
                  to={cat.href}
                  className="card-hover group flex items-start gap-4 rounded-2xl border border-sand-200 bg-white p-4"
                >
                  <span className="tile-ink h-11 w-11 shrink-0">
                    <Icon name={cat.icon} className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-baseline gap-2">
                      <span className="font-semibold text-ink-900 transition-colors group-hover:text-gold-700 [font-family:var(--font-display)]">
                        {cat.name}
                      </span>
                      <span className="text-[0.7rem] font-semibold text-gold-700">{count}</span>
                    </span>
                    <span className="mt-1 block text-[0.83rem] leading-relaxed text-slate-600">{cat.blurb}</span>
                  </span>
                </Link>
              )
            })}
          </div>
        </Section>

        <Section
          id="popular"
          eyebrow="Most used"
          title="Popular tools"
          subtitle="The tools visitors reach for most often — all free, all local."
          moreHref="/image-tools/"
          moreLabel="Browse image tools"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popular.slice(0, 8).map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </Section>

        <Section
          id="why"
          eyebrow="Why Pak-Tel"
          title="Fast, private and honest about what each tool can do"
          subtitle="Built to finish a job in seconds — without handing your files to a stranger’s server."
        >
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
                title: 'No account required',
                body: 'No sign-up and no filenames in analytics. We never see what you process.',
              },
            ].map((item) => (
              <div key={item.title} className="surface p-5">
                <span className="tile-ink h-10 w-10">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold text-ink-900">{item.title}</h3>
                <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <section className="relative mt-16 overflow-hidden rounded-3xl bg-ink-950 p-8 sm:p-12">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/70 to-transparent" />
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="chip chip-dark">
                <ShieldCheck className="text-emerald-400" aria-hidden="true" /> Browser-based privacy
              </p>
              <h2 className="h-display mt-5 text-[1.8rem] text-white sm:text-[2.2rem]">
                How we can promise your files stay private
              </h2>
              <p className="mt-4 leading-relaxed text-slate-300">
                Most “free online converters” upload your file to a server, convert it there and send it back. That copy
                lives on someone else’s disk, often for hours or longer.
              </p>
              <p className="mt-3 leading-relaxed text-slate-300">
                Pak-Tel tools use the File API, Canvas, WebAssembly and JavaScript libraries that run inside your browser
                tab. There is no upload endpoint, so there is nothing to retain.
              </p>
              <ButtonLink to="/guides/browser-based-conversion-privacy/" variant="gold" size="md" className="mt-6">
                How to verify it in 60 seconds <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
            <ol className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-[0.9rem] text-slate-300">
              {[
                'Open developer tools with F12 and switch to the Network tab.',
                'Add a file to any tool — no request should carry it.',
                'Run the conversion. Only page assets load, never your file.',
                'Everything happens in memory; closing the tab removes all traces.',
              ].map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-gold-500/40 bg-gold-500/10 text-[0.7rem] font-bold text-gold-300">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {CATEGORIES.map((cat) => {
          const tools = toolsByCategory(cat.slug)
          return (
            <div key={cat.slug} className="mt-14 border-t border-sand-200 pt-10">
              <Section
                id={cat.slug}
                eyebrow={`${tools.length} tools`}
                title={cat.name}
                subtitle={cat.blurb}
                moreHref={cat.href}
                moreLabel={`All ${tools.length} ${cat.name.toLowerCase()}`}
                spacing={false}
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {tools.slice(0, 6).map((tool) => (
                    <ToolCard key={tool.slug} tool={tool} />
                  ))}
                </div>
                {tools.length > 6 && (
                  <Link
                    to={cat.href}
                    className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-800 transition-colors hover:text-gold-700"
                  >
                    View all {tools.length} {cat.name.toLowerCase()}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                )}
              </Section>
            </div>
          )
        })}

        <Section
          id="guides"
          eyebrow="Learn"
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
                className="card-hover group flex h-full flex-col rounded-2xl border border-sand-200 bg-white p-5"
              >
                <span className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-700">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {guide.readMinutes} min read
                </span>
                <h3 className="mt-2.5 font-semibold leading-snug text-ink-900 group-hover:text-gold-700">
                  {guide.title}
                </h3>
                <p className="mt-2 text-[0.85rem] leading-relaxed text-slate-600">{guide.excerpt}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[0.8rem] font-semibold text-ink-800">
                  Read guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </Section>

        <FAQList items={HOME_FAQS} />

        <section className="surface mt-16 overflow-hidden">
          <div className="border-b border-sand-200 bg-gradient-to-r from-gold-50 via-white to-white px-8 py-10 text-center">
            <p className="eyebrow justify-center">Ready when you are</p>
            <h2 className="h-display mt-3 text-[1.8rem] text-ink-900 sm:text-[2.1rem]">Get something done in seconds</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-600">
              Pick a tool and finish the job — no account, no upload, no cost.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <ButtonLink to="/heic-to-jpg/" size="lg">
                Convert HEIC to JPG
              </ButtonLink>
              <ButtonLink to="/pdf-compressor/" variant="outline" size="lg">
                Compress a PDF
              </ButtonLink>
            </div>
          </div>
        </section>
      </div>
      <div className="h-4" />
    </>
  )
}
