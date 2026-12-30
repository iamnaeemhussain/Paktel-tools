import type { CategorySlug } from './site'
import { NEW_TOOLS } from './toolFamilies'

export type ToolMeta = {
  slug: string
  path: string
  name: string
  description: string
  category: CategorySlug
  icon: string
  popular?: boolean
  keywords?: string[]
  seoTitle?: string
  seoDescription?: string
  detail?: string
  limit?: string
  steps?: string[]
}

export const TOOLS: ToolMeta[] = [
  // ---------- Image ----------
  {
    slug: 'heic-to-jpg',
    path: '/heic-to-jpg/',
    name: 'HEIC to JPG Converter',
    description: 'Convert iPhone HEIC photos to universally supported JPG files, in bulk.',
    category: 'image-tools',
    icon: 'Image',
    popular: true,
    keywords: ['heic to jpg', 'convert heic', 'iphone photo converter'],
  },
  {
    slug: 'image-resizer',
    path: '/image-resizer/',
    name: 'Image Resizer (Width, Height & KB)',
    description: 'Resize images by pixels or down to a target file size such as 50 KB or 100 KB.',
    category: 'image-tools',
    icon: 'Scaling',
    popular: true,
    keywords: ['resize image to 50kb', 'resize image to 100kb', 'image resizer'],
  },
  {
    slug: 'image-compressor',
    path: '/image-compressor/',
    name: 'Image Compressor',
    description: 'Shrink JPG, PNG and WebP images with a quality slider and live size estimates.',
    category: 'image-tools',
    icon: 'Minimize2',
    popular: true,
    keywords: ['compress image', 'reduce image size', 'image compressor'],
  },
  {
    slug: 'png-to-jpg',
    path: '/png-to-jpg/',
    name: 'PNG to JPG Converter',
    description: 'Convert PNG images to JPG with a white, black or custom background.',
    category: 'image-tools',
    icon: 'Replace',
    keywords: ['png to jpg', 'convert png'],
  },
  {
    slug: 'jpg-to-png',
    path: '/jpg-to-png/',
    name: 'JPG to PNG Converter',
    description: 'Turn JPG photos into lossless PNG files for editing and transparency work.',
    category: 'image-tools',
    icon: 'FileImage',
    keywords: ['jpg to png', 'convert jpg'],
  },
  {
    slug: 'webp-to-jpg',
    path: '/webp-to-jpg/',
    name: 'WebP to JPG Converter',
    description: 'Convert WebP images to JPG for apps that still reject the format.',
    category: 'image-tools',
    icon: 'Images',
    keywords: ['webp to jpg', 'convert webp'],
  },
  {
    slug: 'passport-photo-resizer',
    path: '/passport-photo-resizer/',
    name: 'Passport Photo Resizer',
    description: 'Crop photos to passport and visa sizes with a printable 4×6 inch sheet.',
    category: 'image-tools',
    icon: 'Contact',
    keywords: ['passport photo size', 'passport photo resizer', 'visa photo'],
  },
  // ---------- PDF ----------
  {
    slug: 'pdf-compressor',
    path: '/pdf-compressor/',
    name: 'PDF Compressor',
    description: 'Reduce PDF file size by optimising embedded images, with honest before/after sizes.',
    category: 'pdf-tools',
    icon: 'FileArchive',
    popular: true,
    keywords: ['compress pdf', 'reduce pdf size', 'shrink pdf'],
  },
  {
    slug: 'jpg-to-pdf',
    path: '/jpg-to-pdf/',
    name: 'JPG to PDF Converter',
    description: 'Combine photos into one PDF with page size, orientation and margin controls.',
    category: 'pdf-tools',
    icon: 'FilePlus2',
    popular: true,
    keywords: ['jpg to pdf', 'images to pdf', 'photo to pdf'],
  },
  {
    slug: 'merge-pdf',
    path: '/merge-pdf/',
    name: 'Merge PDF',
    description: 'Combine PDF files in the order you choose. Page counts shown before merging.',
    category: 'pdf-tools',
    icon: 'Combine',
    popular: true,
    keywords: ['merge pdf', 'combine pdf', 'join pdf files'],
  },
  {
    slug: 'pdf-to-jpg',
    path: '/pdf-to-jpg/',
    name: 'PDF to JPG Converter',
    description: 'Render PDF pages into JPG images and download them individually or as a ZIP.',
    category: 'pdf-tools',
    icon: 'FileOutput',
    keywords: ['pdf to jpg', 'pdf to image'],
  },
  {
    slug: 'split-pdf',
    path: '/split-pdf/',
    name: 'Split PDF',
    description: 'Extract page ranges or split a PDF into separate single-page files.',
    category: 'pdf-tools',
    icon: 'Scissors',
    keywords: ['split pdf', 'extract pdf pages'],
  },
  {
    slug: 'rotate-pdf',
    path: '/rotate-pdf/',
    name: 'Rotate PDF',
    description: 'Rotate all or selected pages by 90°, 180° or 270° and save a corrected copy.',
    category: 'pdf-tools',
    icon: 'RotateCw',
    keywords: ['rotate pdf', 'fix pdf orientation'],
  },
  // ---------- Text ----------
  {
    slug: 'word-counter',
    path: '/word-counter/',
    name: 'Word Counter',
    description: 'Live word, character, sentence and paragraph counts with reading time.',
    category: 'text-tools',
    icon: 'AlignLeft',
    popular: true,
    keywords: ['word counter', 'count words'],
  },
  {
    slug: 'character-counter',
    path: '/character-counter/',
    name: 'Character Counter',
    description: 'Check character limits for tweets, meta descriptions, SMS and ads.',
    category: 'text-tools',
    icon: 'TextCursorInput',
    keywords: ['character counter', 'character limit'],
  },
  {
    slug: 'json-formatter',
    path: '/json-formatter/',
    name: 'JSON Formatter & Validator',
    description: 'Beautify, minify and validate JSON with precise error locations.',
    category: 'text-tools',
    icon: 'Braces',
    keywords: ['json formatter', 'json validator', 'beautify json'],
  },
  {
    slug: 'case-converter',
    path: '/case-converter/',
    name: 'Case Converter',
    description: 'Switch between sentence, title, upper, lower and slug case instantly.',
    category: 'text-tools',
    icon: 'CaseSensitive',
    keywords: ['case converter', 'uppercase to lowercase'],
  },
  {
    slug: 'qr-code-generator',
    path: '/qr-code-generator/',
    name: 'QR Code Generator',
    description: 'Create downloadable PNG QR codes for links, text, Wi-Fi and email.',
    category: 'text-tools',
    icon: 'QrCode',
    keywords: ['qr code generator', 'free qr code'],
  },
  // ---------- Calculators ----------
  {
    slug: 'age-calculator',
    path: '/age-calculator/',
    name: 'Age Calculator',
    description: 'Exact age in years, months and days, plus your next birthday countdown.',
    category: 'calculators',
    icon: 'Cake',
    popular: true,
    keywords: ['age calculator', 'calculate age from date of birth'],
  },
  {
    slug: 'percentage-calculator',
    path: '/percentage-calculator/',
    name: 'Percentage Calculator',
    description: 'Work out percentages, increases, decreases and the percent of a number.',
    category: 'calculators',
    icon: 'Percent',
    keywords: ['percentage calculator', 'percent change'],
  },
  {
    slug: 'date-duration-calculator',
    path: '/date-duration-calculator/',
    name: 'Date Duration Calculator',
    description: 'Count the days, weeks and months between two dates, with and without end date.',
    category: 'calculators',
    icon: 'CalendarRange',
    keywords: ['date duration calculator', 'days between dates'],
  },
  // ---------- Pakistan ----------
  {
    slug: 'salary-tax-calculator',
    path: '/pk/salary-tax-calculator/',
    name: 'Pakistan Salary Tax Calculator',
    description: 'Estimate annual income tax and monthly take-home pay under FBR salaried slabs.',
    category: 'pk',
    icon: 'Wallet',
    popular: true,
    keywords: ['salary tax calculator pakistan', 'income tax calculator'],
  },
  {
    slug: 'zakat-calculator',
    path: '/pk/zakat-calculator/',
    name: 'Zakat Calculator',
    description: 'Calculate zakat at 2.5% on cash, gold, silver, investments and receivables.',
    category: 'pk',
    icon: 'HandCoins',
    keywords: ['zakat calculator', 'zakat on gold'],
  },
  {
    slug: 'electricity-bill-calculator',
    path: '/pk/electricity-bill-calculator/',
    name: 'Electricity Bill Calculator',
    description: 'Estimate a Pakistani electricity bill from units consumed and your tariff slab.',
    category: 'pk',
    icon: 'Zap',
    keywords: ['electricity bill calculator pakistan', 'wapda bill estimate'],
  },
  ...NEW_TOOLS,
]

export const getTool = (slug: string) => TOOLS.find((t) => t.slug === slug)
export const toolsByCategory = (category: CategorySlug) => TOOLS.filter((t) => t.category === category)
export const categoryPath = (category: CategorySlug) =>
  category === 'pk' ? '/pk/' : `/${category}/`
