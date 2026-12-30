import { TOOLS } from './tools'
import { GUIDES } from './guides'

export type RouteMeta = { title: string; description: string }

const STATIC: Record<string, RouteMeta> = {
  '/': {
    title: 'Pak-Tel Digital Tools — Free Online Tools for Everyday Digital Life',
    description:
      'Free browser-based tools to convert HEIC to JPG, resize images to 50 KB, compress PDFs, merge documents, count words and calculate dates. No uploads, no sign-up.',
  },
  '/image-tools/': {
    title: 'Free Image Tools — Convert, Resize & Compress Images | Pak-Tel',
    description:
      'Convert HEIC, PNG and WebP images, resize photos to a target file size and compress JPGs — all processed locally in your browser.',
  },
  '/pdf-tools/': {
    title: 'Free PDF Tools — Compress, Merge, Split & Convert PDFs | Pak-Tel',
    description:
      'Compress, merge, split, rotate and convert PDFs without uploading your documents. Private, browser-based PDF tools that work on any device.',
  },
  '/text-tools/': {
    title: 'Free Text Tools — Word Counter, JSON Formatter, QR Codes | Pak-Tel',
    description:
      'Count words and characters, format and validate JSON, change letter case and generate QR codes. Everything runs instantly in your browser.',
  },
  '/calculators/': {
    title: 'Free Calculators — Age, Percentage & Date Duration | Pak-Tel',
    description:
      'Calculate exact age from a date of birth, work out percentages and count the days between two dates with clear, step-by-step results.',
  },
  '/developer-tools/': {
    title: 'Free Developer Tools — Hash, JWT, Regex & Colour | Pak-Tel',
    description:
      'Generate MD5 and SHA-256 hashes, decode JWTs, test regular expressions and convert colours — all in your browser, with nothing sent to a server.',
  },
  '/audio-tools/': {
    title: 'Free Audio Tools — Convert, Trim, Join & Record | Pak-Tel',
    description:
      'Convert WAV, M4A and video audio to MP3, trim and join recordings, change speed and record from your microphone. Processing happens on your device.',
  },
  '/video-tools/': {
    title: 'Free Video Tools — Trim, Compress & Mute Video | Pak-Tel',
    description:
      'Trim a video, reduce its size or remove the audio track without uploading the file. Browser-based video processing with no watermark.',
  },
  '/document-tools/': {
    title: 'Free Document Tools — Text to PDF, CSV Viewer | Pak-Tel',
    description:
      'Convert plain text into a formatted PDF and open CSV data as a sortable, searchable table. Files stay on your device.',
  },
  '/qr-tools/': {
    title: 'QR & Barcode Generators — Wi-Fi, Contact, EAN & UPC | Pak-Tel',
    description:
      'Create QR codes for Wi-Fi networks, contact cards, calls, SMS, WhatsApp, locations and events, plus EAN-13, UPC-A and CODE128 barcodes.',
  },
  '/app/': {
    title: 'Install the Pak-Tel Tools App — Works Offline | Pak-Tel',
    description:
      'Install Pak-Tel Tools as an app on Android, iPhone, Windows or macOS. Cached tools keep working offline, and files are still processed on your device.',
  },
  '/offline/': {
    title: 'You Are Offline — Cached Tools Still Work | Pak-Tel',
    description:
      'This page appears when a page is not cached on your device. Tools you have already opened keep working without a connection.',
  },
  '/archive-tools/': {
    title: 'Archive Tools — Create and Open ZIP Files | Pak-Tel',
    description:
      'Compress files and folders into a ZIP archive or open an existing ZIP and download what is inside — all inside your browser.',
  },
  '/pk/': {
    title: 'Pakistan Calculators — Salary Tax, Zakat & Electricity Bill | Pak-Tel',
    description:
      'Pakistan-specific calculators for FBR salaried income tax, zakat on cash and gold, and household electricity bills, with sources and disclaimers.',
  },
  '/guides/': {
    title: 'Guides — Practical How-Tos for Everyday Digital Tasks | Pak-Tel',
    description:
      'Step-by-step guides on converting HEIC photos, shrinking images to a target size, compressing PDFs and keeping your files private.',
  },
  '/about/': {
    title: 'About Pak-Tel Digital Tools',
    description:
      'Who we are, why we build free privacy-first utilities, how files are processed locally in your browser, and how to reach us.',
  },
  '/contact/': {
    title: 'Contact Pak-Tel Digital Tools',
    description: 'Send feedback, report a bug or ask a question about any Pak-Tel tool. Here is how to reach us.',
  },
  '/privacy-policy/': {
    title: 'Privacy Policy | Pak-Tel Digital Tools',
    description:
      'How Pak-Tel handles your files (they stay on your device), what analytics and advertising services we use, cookies, and your privacy rights.',
  },
  '/terms-of-use/': {
    title: 'Terms of Use | Pak-Tel Digital Tools',
    description: 'The terms that apply when you use Pak-Tel Digital Tools and its free online utilities.',
  },
  '/disclaimer/': {
    title: 'Disclaimer | Pak-Tel Digital Tools',
    description:
      'Important limitations of our tools and calculators, including financial, tax and electricity bill estimates for Pakistan.',
  },
  '/cookie-policy/': {
    title: 'Cookie Policy | Pak-Tel Digital Tools',
    description: 'What cookies and local storage Pak-Tel uses, why, and how you can control them.',
  },
  '/404/': { title: 'Page Not Found | Pak-Tel Digital Tools', description: 'The page you requested could not be found.' },
}

const TOOL_META: Record<string, RouteMeta> = {
  'heic-to-jpg': {
    title: 'HEIC to JPG Converter — Free, Private, No Upload | Pak-Tel',
    description:
      'Convert iPhone HEIC and HEIF photos to JPG in your browser. Adjustable quality, batch conversion, ZIP download — files never leave your device.',
  },
  'image-resizer': {
    title: 'Image Resizer — Resize to 20 KB, 50 KB, 100 KB or Custom Pixels | Pak-Tel',
    description:
      'Resize images by width and height or hit a target file size like 50 KB or 100 KB. JPG, PNG and WebP, processed locally with a before/after preview.',
  },
  'image-compressor': {
    title: 'Image Compressor — Reduce JPG, PNG & WebP Size Online | Pak-Tel',
    description:
      'Compress images with a quality slider and see the exact size saved before you download. Free, unlimited and processed entirely in your browser.',
  },
  'png-to-jpg': {
    title: 'PNG to JPG Converter — Flatten Transparency to White | Pak-Tel',
    description:
      'Convert PNG images to JPG with a white, black or custom background. Batch conversion, quality control, no uploads and no watermarks.',
  },
  'jpg-to-png': {
    title: 'JPG to PNG Converter — Lossless Conversion in Your Browser | Pak-Tel',
    description:
      'Turn JPG photos into PNG files locally. No quality slider needed, no server uploads, unlimited free conversions.',
  },
  'webp-to-jpg': {
    title: 'WebP to JPG Converter — Free & Private | Pak-Tel',
    description:
      'Convert WebP images to JPG for older apps and upload forms that reject WebP. Adjustable quality, batch download, processed on your device.',
  },
  'passport-photo-resizer': {
    title: 'Passport Photo Resizer — 2×2 in, 35×45 mm & Visa Sizes | Pak-Tel',
    description:
      'Crop a photo to standard passport and visa dimensions, then download a single image or a printable 4×6 inch sheet with crop guides.',
  },
  'pdf-compressor': {
    title: 'PDF Compressor — Reduce PDF File Size Locally | Pak-Tel',
    description:
      'Shrink PDFs by recompressing embedded images. See the real before and after size — no false promises, no uploads, no watermarks.',
  },
  'jpg-to-pdf': {
    title: 'JPG to PDF Converter — Combine Photos into One PDF | Pak-Tel',
    description:
      'Turn JPG, PNG or WebP images into a single PDF. Reorder pages, choose A4 or Letter, portrait or landscape, and set margins.',
  },
  'merge-pdf': {
    title: 'Merge PDF — Combine PDF Files Free & Offline | Pak-Tel',
    description:
      'Merge multiple PDFs into one document in your chosen order. Page counts shown before merging, and files are processed on your device.',
  },
  'pdf-to-jpg': {
    title: 'PDF to JPG Converter — Export Pages as Images | Pak-Tel',
    description:
      'Convert PDF pages to high-quality JPG images at your chosen resolution. Download individually or as a ZIP archive.',
  },
  'split-pdf': {
    title: 'Split PDF — Extract Pages and Ranges | Pak-Tel',
    description:
      'Split a PDF into separate files per page or extract custom page ranges. Free, private and browser-based.',
  },
  'rotate-pdf': {
    title: 'Rotate PDF — Fix Page Orientation Online | Pak-Tel',
    description:
      'Rotate every page or only the pages you select by 90°, 180° or 270°. Save a corrected copy without uploading your document.',
  },
  'word-counter': {
    title: 'Word Counter — Words, Characters & Reading Time | Pak-Tel',
    description:
      'Count words, characters, sentences and paragraphs as you type, with estimated reading time. Works offline and never sends your text anywhere.',
  },
  'character-counter': {
    title: 'Character Counter — Check Limits for Tweets, Meta & SMS | Pak-Tel',
    description:
      'Count characters with and without spaces and check them against common limits for X posts, meta descriptions, SMS and Google Ads.',
  },
  'json-formatter': {
    title: 'JSON Formatter & Validator — Beautify and Minify JSON | Pak-Tel',
    description:
      'Format messy JSON, minify it, and find syntax errors with line and column details. Nothing is uploaded — validation runs in your browser.',
  },
  'case-converter': {
    title: 'Case Converter — UPPER, lower, Title, Sentence & slug | Pak-Tel',
    description:
      'Convert text between uppercase, lowercase, title case, sentence case, camelCase, snake_case and URL slugs in one click.',
  },
  'qr-code-generator': {
    title: 'QR Code Generator — Free PNG QR Codes, No Expiry | Pak-Tel',
    description:
      'Create QR codes for links, text, Wi-Fi and email. Customise colours and size, then download a PNG that never expires.',
  },
  'age-calculator': {
    title: 'Age Calculator — Exact Age in Years, Months & Days | Pak-Tel',
    description:
      'Calculate your exact age from a date of birth, total days lived, and the days until your next birthday. Leap-year aware.',
  },
  'percentage-calculator': {
    title: 'Percentage Calculator — Percent Of, Change & Difference | Pak-Tel',
    description:
      'Work out X% of Y, what percent one number is of another, and percentage increase or decrease with worked examples.',
  },
  'date-duration-calculator': {
    title: 'Date Duration Calculator — Days Between Two Dates | Pak-Tel',
    description:
      'Count days, weeks, months and years between two dates, optionally excluding the end date, with business-day counts.',
  },
  'salary-tax-calculator': {
    title: 'Pakistan Salary Tax Calculator 2025-26 (FBR Slabs) | Pak-Tel',
    description:
      'Estimate annual income tax and monthly take-home salary using FBR salaried tax slabs, with assumptions and sources shown.',
  },
  'zakat-calculator': {
    title: 'Zakat Calculator — 2.5% on Cash, Gold, Silver & Investments | Pak-Tel',
    description:
      'Calculate zakat on cash, gold, silver, business stock and receivables, with Nisab thresholds and a clear breakdown.',
  },
  'electricity-bill-calculator': {
    title: 'Electricity Bill Calculator Pakistan — Estimate Units & Cost | Pak-Tel',
    description:
      'Estimate a Pakistani electricity bill from monthly units, protected/unprotected status and your distribution company.',
  },
}

export const ROUTE_META: Record<string, RouteMeta> = {
  ...STATIC,
  ...Object.fromEntries(TOOLS.map((t) => [t.path, TOOL_META[t.slug] ?? { title: t.seoTitle ?? `${t.name} | Pak-Tel`, description: t.seoDescription ?? t.description }])),
  ...Object.fromEntries(
    GUIDES.map((g) => [
      `/guides/${g.slug}/`,
      { title: g.title.length > 52 ? g.title : `${g.title} | Pak-Tel`, description: g.description },
    ]),
  ),
}

export function getRouteMeta(pathname: string): RouteMeta {
  const normalised = pathname.endsWith('/') ? pathname : `${pathname}/`
  return ROUTE_META[normalised] ?? ROUTE_META['/404/']
}

export const ALL_PATHS = Object.keys(ROUTE_META).filter((p) => p !== '/404/')

/** The offline fallback is prerendered so the service worker can cache it, but it must never
 *  appear in the sitemap or be indexed as a substitute for a real page. */
export const NOINDEX_PATHS = ['/404/', '/offline/']
export const SITEMAP_PATHS = ALL_PATHS.filter((p) => !NOINDEX_PATHS.includes(p))
