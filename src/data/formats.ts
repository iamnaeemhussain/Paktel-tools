export type FormatKey = 'jpg' | 'png' | 'webp' | 'heic' | 'avif' | 'gif' | 'bmp' | 'svg'

export type FormatInfo = {
  key: FormatKey
  label: string
  ext: string
  mime: string
  accept: string
  lossy: boolean
  alpha: boolean
  /** What the format is, in one or two sentences. */
  what: string
  /** Where the format is the right choice. */
  best: string
  /** Known constraints when converting to/from it in a browser. */
  caveat: string
}

export const FORMATS: Record<FormatKey, FormatInfo> = {
  jpg: {
    key: 'jpg',
    label: 'JPG',
    ext: 'jpg',
    mime: 'image/jpeg',
    accept: '.jpg,.jpeg,image/jpeg',
    lossy: true,
    alpha: false,
    what: 'JPG (or JPEG) is the most widely supported photo format in the world. It uses lossy compression tuned for photographs, and every browser, phone, printer and upload form accepts it.',
    best: 'Sharing photographs, printing, email attachments and any upload form that names a format explicitly.',
    caveat: 'JPG has no transparency, so transparent areas must be flattened onto a solid colour. It is also lossy — every re-save discards a little more detail.',
  },
  png: {
    key: 'png',
    label: 'PNG',
    ext: 'png',
    mime: 'image/png',
    accept: '.png,image/png',
    lossy: false,
    alpha: true,
    what: 'PNG is a lossless format designed for graphics. It stores every pixel exactly, supports full transparency and compresses flat colours and sharp edges far better than JPG.',
    best: 'Logos, icons, screenshots, charts and anything with transparency or fine text.',
    caveat: 'PNG files of photographs are usually several times larger than the equivalent JPG, because lossless storage keeps detail that a camera image does not need.',
  },
  webp: {
    key: 'webp',
    label: 'WebP',
    ext: 'webp',
    mime: 'image/webp',
    accept: '.webp,image/webp',
    lossy: true,
    alpha: true,
    what: 'WebP is Google\'s image format for the web. It typically beats JPG by 25–35% at the same visual quality, supports transparency, and is accepted by every current browser.',
    best: 'Websites and apps you control, where smaller files mean faster pages.',
    caveat: 'Older desktop software, some upload forms and a number of government portals still reject WebP. Encoding support also varies: Safari can decode WebP but may fall back to PNG when asked to encode it.',
  },
  heic: {
    key: 'heic',
    label: 'HEIC',
    ext: 'heic',
    mime: 'image/heic',
    accept: '.heic,.heif,image/heic,image/heif',
    lossy: true,
    alpha: false,
    what: 'HEIC is the default photo format on iPhones since iOS 11. It stores roughly half the data of a JPG at similar quality, which is excellent on the phone and awkward everywhere else.',
    best: 'Camera roll storage on Apple devices.',
    caveat: 'Windows, many Android phones and most upload forms cannot open HEIC. This converter decodes it with a WebAssembly build of libheif inside your browser.',
  },
  avif: {
    key: 'avif',
    label: 'AVIF',
    ext: 'avif',
    mime: 'image/avif',
    accept: '.avif,image/avif',
    lossy: true,
    alpha: true,
    what: 'AVIF is based on the AV1 video codec and compresses photographic detail better than WebP, with support for transparency and wide colour. It is the newest of the mainstream formats.',
    best: 'Modern websites where file size matters and browsers are current.',
    caveat: 'Browsers can decode AVIF but almost none can encode it, so this tool converts AVIF into a universal format rather than the other way round.',
  },
  gif: {
    key: 'gif',
    label: 'GIF',
    ext: 'gif',
    mime: 'image/gif',
    accept: '.gif,image/gif',
    lossy: true,
    alpha: true,
    what: 'GIF is an eight-bit format limited to 256 colours per frame, famous for simple animation and for refusing to die. For still images PNG is sharper and smaller.',
    best: 'Legacy compatibility and short animations (though WebP or video is better).',
    caveat: 'Animation is not preserved when converting to a still format — only the first frame is used. Gradients will show banding because of the 256-colour limit.',
  },
  bmp: {
    key: 'bmp',
    label: 'BMP',
    ext: 'bmp',
    mime: 'image/bmp',
    accept: '.bmp,image/bmp',
    lossy: false,
    alpha: true,
    what: 'BMP is an uncompressed Windows bitmap format from the early 1990s. Files are large because pixels are stored raw, with no compression at all.',
    best: 'Almost nothing today — it survives mainly in older Windows software and embedded systems.',
    caveat: 'A handful of BMP variants (RLE-compressed, 16-bit bitfields) are not decoded by every browser. 24-bit and 32-bit BMPs convert reliably.',
  },
  svg: {
    key: 'svg',
    label: 'SVG',
    ext: 'svg',
    mime: 'image/svg+xml',
    accept: '.svg,image/svg+xml',
    lossy: false,
    alpha: true,
    what: 'SVG is vector graphics described in XML: shapes, paths and text that stay sharp at any size. It is the right format for logos and icons on the web.',
    best: 'Logos, icons, diagrams and anything that must scale without blurring.',
    caveat: 'Rasterising an SVG fixes one resolution — the sharpness benefit is lost. SVGs that reference external fonts or images may render differently, and scripts inside SVG files are not executed here.',
  },
}

export const CONVERTIBLE: FormatKey[] = ['jpg', 'png', 'webp', 'heic', 'avif', 'gif', 'bmp', 'svg']
export const OUTPUT_FORMATS: FormatKey[] = ['jpg', 'png', 'webp']
