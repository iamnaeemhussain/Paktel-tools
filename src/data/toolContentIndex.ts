import { TOOL_CONTENT as IMAGE_CONTENT } from './toolContent'
import { PDF_CONTENT } from './toolContentPdf'
import { TEXT_CONTENT } from './toolContentText'
import { CALC_CONTENT } from './toolContentCalc'
import { AUTO_CONTENT, supportSections } from './toolContentAuto'
import { getTool } from './tools'

export type { ToolContent } from './toolContent'

type Content = import('./toolContent').ToolContent

/**
 * Hand-written pages carry their own steps, examples and FAQs. They still get the
 * shared formats/browser/troubleshooting sections so every tool page answers the
 * same practical questions, inserted just before the privacy section.
 */
function withSupportSections(entries: Record<string, Content>): Record<string, Content> {
  const out: Record<string, Content> = {}
  for (const [slug, content] of Object.entries(entries)) {
    const tool = getTool(slug)
    if (!tool) {
      out[slug] = content
      continue
    }
    const existing = new Set(content.sections.map((section) => section.h2))
    const additions = supportSections(tool).sections.filter((section) => !existing.has(section.h2))
    const sections = [...content.sections]
    const privacyIndex = sections.findIndex((section) => /privacy/i.test(section.h2))
    sections.splice(privacyIndex === -1 ? sections.length : privacyIndex, 0, ...additions)
    out[slug] = { ...content, sections }
  }
  return out
}

export const TOOL_CONTENT: Record<string, Content> = {
  ...AUTO_CONTENT,
  ...withSupportSections(IMAGE_CONTENT),
  ...withSupportSections(PDF_CONTENT),
  ...withSupportSections(TEXT_CONTENT),
  ...withSupportSections(CALC_CONTENT),
}
