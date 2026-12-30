import { lazy, Suspense } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { ToolLayout } from '../../components/tools/ToolLayout'
import { TOOL_CONTENT } from '../../data/toolContentIndex'
import { TOOLS } from '../../data/tools'

const registry: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  'heic-to-jpg': lazy(() => import('../../tools/image/HeicToJpgTool').then((m) => ({ default: m.HeicToJpgTool }))),
  'image-resizer': lazy(() => import('../../tools/image/ImageResizerTool').then((m) => ({ default: m.ImageResizerTool }))),
  'image-compressor': lazy(() => import('../../tools/image/ImageCompressorTool').then((m) => ({ default: m.ImageCompressorTool }))),
  'png-to-jpg': lazy(() =>
    import('../../tools/image/FormatConverterTool').then((m) => ({
      default: () => (
        <m.FormatConverterTool accept=".png,image/png" outputFormat="image/jpeg" outputExt="jpg" allowBackground />
      ),
    })),
  ),
  'jpg-to-png': lazy(() =>
    import('../../tools/image/FormatConverterTool').then((m) => ({
      default: () => <m.FormatConverterTool accept=".jpg,.jpeg,image/jpeg" outputFormat="image/png" outputExt="png" qualityEnabled={false} />,
    })),
  ),
  'webp-to-jpg': lazy(() =>
    import('../../tools/image/FormatConverterTool').then((m) => ({
      default: () => <m.FormatConverterTool accept=".webp,image/webp" outputFormat="image/jpeg" outputExt="jpg" />,
    })),
  ),
  'passport-photo-resizer': lazy(() =>
    import('../../tools/image/PassportPhotoTool').then((m) => ({ default: m.PassportPhotoTool })),
  ),
  'pdf-compressor': lazy(() => import('../../tools/pdf/PdfCompressorTool').then((m) => ({ default: m.PdfCompressorTool }))),
  'jpg-to-pdf': lazy(() => import('../../tools/pdf/JpgToPdfTool').then((m) => ({ default: m.JpgToPdfTool }))),
  'merge-pdf': lazy(() => import('../../tools/pdf/MergePdfTool').then((m) => ({ default: m.MergePdfTool }))),
  'pdf-to-jpg': lazy(() => import('../../tools/pdf/PdfToJpgTool').then((m) => ({ default: m.PdfToJpgTool }))),
  'split-pdf': lazy(() => import('../../tools/pdf/SplitPdfTool').then((m) => ({ default: m.SplitPdfTool }))),
  'rotate-pdf': lazy(() => import('../../tools/pdf/RotatePdfTool').then((m) => ({ default: m.RotatePdfTool }))),
  'word-counter': lazy(() => import('../../tools/text/WordCounterTool').then((m) => ({ default: m.WordCounterTool }))),
  'character-counter': lazy(() => import('../../tools/text/CharacterCounterTool').then((m) => ({ default: m.CharacterCounterTool }))),
  'json-formatter': lazy(() => import('../../tools/text/JsonFormatterTool').then((m) => ({ default: m.JsonFormatterTool }))),
  'case-converter': lazy(() => import('../../tools/text/CaseConverterTool').then((m) => ({ default: m.CaseConverterTool }))),
  'qr-code-generator': lazy(() => import('../../tools/text/QrCodeGeneratorTool').then((m) => ({ default: m.QrCodeGeneratorTool }))),
  'age-calculator': lazy(() => import('../../tools/calc/AgeCalculatorTool').then((m) => ({ default: m.AgeCalculatorTool }))),
  'percentage-calculator': lazy(() =>
    import('../../tools/calc/PercentageCalculatorTool').then((m) => ({ default: m.PercentageCalculatorTool })),
  ),
  'date-duration-calculator': lazy(() =>
    import('../../tools/calc/DateDurationCalculatorTool').then((m) => ({ default: m.DateDurationCalculatorTool })),
  ),
  'salary-tax-calculator': lazy(() =>
    import('../../tools/calc/SalaryTaxCalculatorTool').then((m) => ({ default: m.SalaryTaxCalculatorTool })),
  ),
  'zakat-calculator': lazy(() => import('../../tools/calc/ZakatCalculatorTool').then((m) => ({ default: m.ZakatCalculatorTool }))),
  'electricity-bill-calculator': lazy(() =>
    import('../../tools/calc/ElectricityBillCalculatorTool').then((m) => ({ default: m.ElectricityBillCalculatorTool })),
  ),
}

export function ToolPage({ slug: slugProp }: { slug?: string }) {
  const { slug: paramSlug = '' } = useParams()
  const slug = slugProp ?? paramSlug
  const tool = TOOLS.find((t) => t.slug === slug)
  const content = TOOL_CONTENT[slug]
  const Component = registry[slug]

  if (!tool || !content || !Component) return <Navigate to="/404/" replace />

  return (
    <ToolLayout
      slug={slug}
      steps={content.steps}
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
        <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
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
