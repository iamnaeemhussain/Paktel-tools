import { TOOL_CONTENT as IMAGE_CONTENT } from './toolContent'
import { PDF_CONTENT } from './toolContentPdf'
import { TEXT_CONTENT } from './toolContentText'
import { CALC_CONTENT } from './toolContentCalc'

export type { ToolContent } from './toolContent'

export const TOOL_CONTENT: Record<string, import('./toolContent').ToolContent> = {
  ...IMAGE_CONTENT,
  ...PDF_CONTENT,
  ...TEXT_CONTENT,
  ...CALC_CONTENT,
}
