import { TOOL_CONTENT as IMAGE_CONTENT } from './toolContent'
import { PDF_CONTENT } from './toolContentPdf'
import { TEXT_CONTENT } from './toolContentText'
import { CALC_CONTENT } from './toolContentCalc'
import { AUTO_CONTENT } from './toolContentAuto'

export type { ToolContent } from './toolContent'

export const TOOL_CONTENT: Record<string, import('./toolContent').ToolContent> = {
  ...AUTO_CONTENT,
  ...IMAGE_CONTENT,
  ...PDF_CONTENT,
  ...TEXT_CONTENT,
  ...CALC_CONTENT,
}
