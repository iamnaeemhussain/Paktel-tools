import { Suspense } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { ToolLayout } from '../../components/tools/ToolLayout'
import { TOOL_CONTENT } from '../../data/toolContentIndex'
import { TOOLS } from '../../data/tools'
import { TOOL_COMPONENTS } from '../../tools/registry'

export function ToolPage({ slug: slugProp }: { slug?: string }) {
  const { slug: paramSlug = '' } = useParams()
  const slug = slugProp ?? paramSlug
  const tool = TOOLS.find((t) => t.slug === slug)
  const content = TOOL_CONTENT[slug]
  const Component = TOOL_COMPONENTS[slug]

  if (!tool || !content || !Component) return <Navigate to="/404/" replace />

  return (
    <ToolLayout
      slug={slug}
      steps={content.steps}
      stepNote={content.stepNote}
      faqs={content.faqs}
      related={content.related}
      content={
        <>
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
          <p className="text-sm text-slate-500">Last reviewed: 30 December 2026.</p>
        </>
      }
    >
      {typeof window === 'undefined' ? (
        // During the static prerender the interactive tool is not mounted; the
        // surrounding content (headings, instructions, FAQs) is what crawlers need.
        <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-dashed border-sand-300 bg-sand-50 p-6 text-center text-sm text-slate-500">
          The interactive {tool.name.toLowerCase()} loads in your browser — no upload, no sign-up.
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="flex min-h-[240px] items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Loading tool…
            </div>
          }
        >
          <Component />
        </Suspense>
      )}
    </ToolLayout>
  )
}
