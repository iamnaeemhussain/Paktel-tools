export type QA = { q: string; a: string }

export function FAQList({ items, title = 'Frequently asked questions' }: { items: QA[]; title?: string }) {
  if (!items.length) return null
  return (
    <section aria-labelledby="faq-heading" className="mt-12">
      <p className="eyebrow">Answers</p>
      <h2 id="faq-heading" className="section-title mt-2">
        {title}
      </h2>
      <div className="surface mt-5 divide-y divide-sand-200 overflow-hidden">
        {items.map((item) => (
          <details key={item.q} className="group px-5 py-4 sm:px-6 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer items-center justify-between gap-4 text-left font-semibold text-ink-900 [font-family:var(--font-display)]">
              {item.q}
              <span
                aria-hidden="true"
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-sand-300 text-sm text-ink-600 transition-transform group-open:rotate-45 group-open:border-gold-400 group-open:text-gold-700"
              >
                +
              </span>
            </summary>
            <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-600">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
