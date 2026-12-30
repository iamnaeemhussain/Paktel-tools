export const SITE = {
  name: 'Pak-Tel Digital Tools',
  shortName: 'Pak-Tel',
  tagline: 'Free tools for everyday digital life.',
  url: 'https://pak-tel.com',
  description:
    'Free, private online tools to convert, resize, compress and merge files — plus text utilities and calculators. Everything runs in your browser.',
  email: 'hello@pak-tel.com',
  lastUpdated: '2026-12-30',
  // Advertising / analytics are disabled until the owner supplies real IDs.
  adsensePublisherId: '' as string,
  gaMeasurementId: '' as string,
} as const

export const CATEGORIES = [
  {
    slug: 'image-tools',
    name: 'Image Tools',
    href: '/image-tools/',
    blurb: 'Convert, resize and compress photos without losing quality — or your privacy.',
    icon: 'Image',
    accent: 'from-sky-500/20 to-blue-500/10',
  },
  {
    slug: 'pdf-tools',
    name: 'PDF Tools',
    href: '/pdf-tools/',
    blurb: 'Merge, compress, split and convert PDF documents entirely on your device.',
    icon: 'FileText',
    accent: 'from-rose-500/20 to-orange-500/10',
  },
  {
    slug: 'text-tools',
    name: 'Text Tools',
    href: '/text-tools/',
    blurb: 'Count words, format JSON, change letter case and generate QR codes.',
    icon: 'Type',
    accent: 'from-violet-500/20 to-purple-500/10',
  },
  {
    slug: 'calculators',
    name: 'Calculators',
    href: '/calculators/',
    blurb: 'Everyday date and percentage maths, explained step by step.',
    icon: 'Calculator',
    accent: 'from-emerald-500/20 to-teal-500/10',
  },
  {
    slug: 'pk',
    name: 'Pakistan Tools',
    href: '/pk/',
    blurb: 'Salary tax, zakat and electricity bill calculators with cited sources.',
    icon: 'Flag',
    accent: 'from-green-600/20 to-emerald-500/10',
  },
] as const

export type CategorySlug = (typeof CATEGORIES)[number]['slug']
