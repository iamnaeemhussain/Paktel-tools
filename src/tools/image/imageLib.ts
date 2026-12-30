import { encodeImage, extName, loadImage } from '../../lib/utils'

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,.heic,.heif'
export const HEIC_ACCEPT = '.heic,.heif,image/heic,image/heif'

export type DecodedImage = { canvas: HTMLCanvasElement; width: number; height: number; type: string }

export function isHeic(file: File) {
  const ext = extName(file.name)
  return ext === 'heic' || ext === 'heif' || file.type === 'image/heic' || file.type === 'image/heif'
}

/** Convert a HEIC/HEIF file to a JPEG blob using libheif compiled to WebAssembly (heic2any). */
export async function heicToJpegBlob(file: File, quality: number): Promise<Blob> {
  const mod = (await import('heic2any')) as unknown as { default?: typeof import('heic2any').default }
  const heic2any = mod.default
  if (!heic2any) throw new Error('The HEIC decoder could not be loaded. Please reload the page and try again.')
  try {
    const out = await heic2any({ blob: file, toType: 'image/jpeg', quality: Math.min(1, Math.max(0.1, quality)) })
    const blob = Array.isArray(out) ? out[0] : out
    if (!blob) throw new Error('empty')
    return blob
  } catch {
    throw new Error(
      'This HEIC/HEIF file could not be decoded. It may be corrupted, use an unsupported HEIC variant, or be a Live Photo container. Try re-exporting it from Photos.',
    )
  }
}

/** Decode any browser-supported image into an offscreen canvas (bounded by maxPixels to avoid freezes). */
export async function decodeToCanvas(file: Blob, maxPixels = 40_000_000): Promise<DecodedImage> {
  // HEIC/HEIF needs an explicit WebAssembly decoder; browsers cannot open it natively.
  const blob = file instanceof File && isHeic(file) ? await heicToJpegBlob(file, 0.95) : file
  const img = await loadImage(blob)
  const width = img.naturalWidth || img.width
  const height = img.naturalHeight || img.height
  if (!width || !height) throw new Error('The image has no dimensions and may be corrupted.')
  if (width * height > maxPixels) {
    throw new Error(
      `This image is ${width}×${height} pixels, which is too large to process safely in a browser tab. Resize it first or use a smaller version.`,
    )
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available in this browser.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0)
  return { canvas, width, height, type: blob.type || file.type }
}

export function outputFileName(name: string, ext: string) {
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  return `${base}.${ext}`
}

export const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}

export async function encodeCanvas(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number,
  background?: string,
  maxWidth?: number,
  maxHeight?: number,
): Promise<Blob> {
  if (!maxWidth || !maxHeight) {
    return encodeImage(canvas, canvas.width, canvas.height, mime, quality, background)
  }
  return encodeImage(canvas, maxWidth, maxHeight, mime, quality, background)
}

/**
 * Compression search: find the highest quality whose output fits `targetBytes`.
 * Returns the closest achievable result and whether the target was met.
 */
export async function compressToTarget(
  canvas: HTMLCanvasElement,
  mime: string,
  targetBytes: number,
  opts: { minQuality?: number; background?: string; resize?: (q: number) => { w: number; h: number } } = {},
): Promise<{ blob: Blob; quality: number; met: boolean }> {
  const minQuality = opts.minQuality ?? 0.35
  let low = minQuality
  let high = 0.96
  let best: { blob: Blob; quality: number } | null = null

  const attempt = async (q: number) => {
    const dims = opts.resize ? opts.resize(q) : { w: canvas.width, h: canvas.height }
    return encodeImage(canvas, dims.w, dims.h, mime, q, opts.background)
  }

  // Quick check: can the best case even meet the target?
  const top = await attempt(high)
  if (top.size <= targetBytes) return { blob: top, quality: high, met: true }

  for (let i = 0; i < 7; i++) {
    const mid = (low + high) / 2
    const blob = await attempt(mid)
    if (blob.size <= targetBytes) {
      best = { blob, quality: mid }
      low = mid
    } else {
      high = mid
    }
    if (high - low < 0.02) break
  }

  if (best) return { blob: best.blob, quality: best.quality, met: true }

  // Still too big at minimum quality -> progressively downscale, then give up gracefully.
  const finalBlob = await attempt(minQuality)
  let scale = 0.85
  let candidate = finalBlob
  for (let i = 0; i < 4 && candidate.size > targetBytes; i++) {
    const w = Math.max(64, Math.round(canvas.width * scale))
    const h = Math.max(64, Math.round(canvas.height * scale))
    candidate = await encodeImage(canvas, w, h, mime, minQuality, opts.background)
    scale *= 0.8
  }
  return { blob: candidate, quality: minQuality, met: candidate.size <= targetBytes }
}
