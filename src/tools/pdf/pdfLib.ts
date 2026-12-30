import type { PDFDocumentProxy } from 'pdfjs-dist'

export const PDF_ACCEPT = '.pdf,application/pdf'

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null

/** Lazily load PDF.js and configure its worker (only when a PDF tool is actually used). */
export async function getPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import('pdfjs-dist')
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default
      return pdfjs
    })()
  }
  return pdfjsPromise
}

export async function openPdfjs(file: File | ArrayBuffer): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfjs()
  const data = file instanceof ArrayBuffer ? file : await file.arrayBuffer()
  try {
    pdfjsLastTask = pdfjs.getDocument({ data: new Uint8Array(data) }) as unknown as PdfLoadingTask
    return await pdfjsLastTask.promise
  } catch (err) {
    const name = (err as { name?: string })?.name ?? ''
    if (name === 'PasswordException') {
      throw new Error('This PDF is password protected. Open it in a PDF reader, remove the password and save a copy first.')
    }
    throw new Error('This PDF could not be read. It may be corrupted, encrypted or not a real PDF file.')
  }
}

type PdfLoadingTask = { destroy: () => Promise<void>; promise: Promise<PDFDocumentProxy> }
let pdfjsLastTask: PdfLoadingTask | null = null

/** Release the PDF.js worker for the last opened document. */
export async function closePdfjs() {
  try {
    await pdfjsLastTask?.destroy()
  } catch {
    /* already destroyed */
  }
  pdfjsLastTask = null
}

export type RenderedPage = { index: number; blob: Blob; width: number; height: number }

/** Render each page to a JPEG blob at the requested DPI. */
export async function renderPdfToJpegs(
  file: File,
  dpi: number,
  quality: number,
  onProgress?: (done: number, total: number) => void,
): Promise<{ pages: RenderedPage[]; total: number }> {
  const doc = await openPdfjs(file)
  const pages: RenderedPage[] = []
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i)
    const viewport = page.getViewport({ scale: dpi / 72 })
    const canvas = document.createElement('canvas')
    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas is not available in this browser.')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    await page.render({ canvas, canvasContext: ctx, viewport }).promise
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (!blob) throw new Error(`Page ${i} could not be converted to an image.`)
    pages.push({ index: i, blob, width: canvas.width, height: canvas.height })
    page.cleanup()
    onProgress?.(i, doc.numPages)
  }
  await closePdfjs()
  return { pages, total: doc.numPages }
}

export function parseRange(input: string, pageCount: number): number[] {
  const pages = new Set<number>()
  const cleaned = input.replace(/\s+/g, '')
  if (!cleaned) return []
  for (const part of cleaned.split(',')) {
    if (!part) continue
    const m = /^(\d+)(?:-(\d+))?$/.exec(part)
    if (!m) throw new Error(`"${part}" is not a valid page range. Use formats like 1-3 or 2,5,7.`)
    const start = Number(m[1])
    const end = m[2] ? Number(m[2]) : start
    if (start < 1 || end < start) throw new Error(`Range "${part}" is invalid. Pages start at 1.`)
    if (end > pageCount) throw new Error(`Range "${part}" exceeds the document, which has ${pageCount} pages.`)
    for (let i = start; i <= end; i++) pages.add(i)
  }
  return [...pages].sort((a, b) => a - b)
}

export async function loadPdfLib(bytes: ArrayBuffer) {
  const { PDFDocument } = await import('pdf-lib')
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false })
  } catch (err) {
    const message = String((err as Error)?.message ?? err)
    if (/encrypt/i.test(message)) {
      throw new Error('This PDF is encrypted. Remove the password in a PDF reader and save an unlocked copy, then try again.')
    }
    throw new Error('This PDF could not be opened. It may be corrupted or not a valid PDF file.')
  }
}

export const PAGE_SIZES = {
  a4: { label: 'A4 (210 × 297 mm)', w: 595.28, h: 841.89 },
  letter: { label: 'Letter (8.5 × 11 in)', w: 612, h: 792 },
  fit: { label: 'Fit to image', w: 0, h: 0 },
} as const

export type PageSizeKey = keyof typeof PAGE_SIZES
