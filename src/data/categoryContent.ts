import type { QA } from '../components/ui/FAQ'

export type CategoryContent = {
  h1: string
  lede: string
  intro: string[]
  sections: { h2: string; body?: string[]; list?: string[] }[]
  faqs: QA[]
}

export const CATEGORY_CONTENT: Record<string, CategoryContent> = {
  'image-tools': {
    h1: 'Free image tools that respect your privacy',
    lede: 'Convert HEIC, PNG and WebP, resize photos to an exact file size, compress for the web and crop passport photos — all without uploading a single image.',
    intro: [
      'Photos arrive in more formats than ever: HEIC from iPhones, WebP from websites, AVIF from modern CDNs. Meanwhile the systems that want your images — job portals, visa forms, email servers — still expect plain JPG under a specific size.',
      'These tools solve that gap. Each one reads the image from your disk into browser memory, processes it with the Canvas API or a WebAssembly decoder, and hands you back a file to download. Nothing is transmitted.',
    ],
    sections: [
      {
        h2: 'Which tool should I use?',
        list: [
          'HEIC to JPG — iPhone photos that will not open on Windows or in upload forms',
          'Image Resizer — a hard limit such as 50 KB, 100 KB, or an exact pixel size',
          'Image Compressor — general size reduction with a quality slider',
          'PNG / JPG / WebP converters — when a system only accepts one format',
          'Passport Photo Resizer — 35 × 45 mm, 2 × 2 in and other ID sizes',
        ],
      },
      {
        h2: 'A word about quality',
        body: [
          'JPG and WebP are lossy: they shrink files by discarding detail. At 85–90% quality the difference is invisible at normal viewing sizes, but every save re-compresses. Work from the original, and keep it.',
          'If a target size cannot be reached at any usable quality, our tools return the closest practical result and tell you the achieved size. A 4 MB photograph cannot honestly become 20 KB and still look like itself.',
        ],
      },
      {
        h2: 'Formats and limits',
        body: [
          'Input formats depend on your browser: JPG, PNG, WebP, AVIF and GIF are supported everywhere current. HEIC requires our WebAssembly decoder. Very large images (above roughly 40 megapixels) are rejected rather than risking a frozen tab.',
        ],
      },
    ],
    faqs: [
      { q: 'Are the images uploaded to a server?', a: 'No. Every image tool on this site processes files locally in your browser. The Network tab in developer tools shows no upload.' },
      { q: 'Is there a limit on how many images I can process?', a: 'No server-side limit and no daily quota. Practical limits come from your device’s memory.' },
      { q: 'Do you strip EXIF data?', a: 'Re-encoding through a canvas produces a clean file without EXIF, which also removes GPS coordinates. Some metadata is lost in exchange.' },
      { q: 'Do the tools remove watermarks?', a: 'They never add one. We also do not remove watermarks from images you do not own.' },
    ],
  },
  'pdf-tools': {
    h1: 'Free PDF tools for documents you would rather not upload',
    lede: 'Compress, merge, split, rotate and convert PDFs in your browser. Contracts, scans and ID documents stay on your device.',
    intro: [
      'PDF is the format everyone is asked to submit and nobody enjoys editing. Need one file instead of five? A scan under 2 MB? Pages rotated the right way? Each of those is a small, mechanical job — and none of them requires sending your document to a stranger’s server.',
      'These tools use PDF.js for rendering and pdf-lib for writing. Both run in your browser, so a 60-page contract is processed on your own processor.',
    ],
    sections: [
      {
        h2: 'Choosing the right PDF tool',
        list: [
          'Compress — a scanned PDF is too large for email or a portal',
          'Merge — several documents must be submitted as one',
          'Split — you need a page range, or one file per page',
          'Rotate — pages are sideways or upside down',
          'JPG to PDF — photos of documents need to become a single PDF',
          'PDF to JPG — you need images of pages for a listing or slide',
        ],
      },
      {
        h2: 'What compression can honestly achieve',
        body: [
          'PDF size is dominated by embedded images. Re-encoding them at 150 DPI typically cuts a scan by 50–80% with no loss of readability on screen. Text-only PDFs have nothing to re-encode, so the saving may be zero — and we will say so rather than claiming otherwise.',
          'Image mode turns each page into a picture, so text stops being selectable. If the document must remain accessible or searchable, use lossless mode, which leaves text intact but saves less.',
        ],
      },
      {
        h2: 'Security and limits',
        body: [
          'Password-protected PDFs are detected and reported clearly, not silently skipped. Very large documents are limited by device memory — a desktop browser handles far more than a phone. Nothing is stored after you close the tab.',
        ],
      },
    ],
    faqs: [
      { q: 'Are my documents uploaded anywhere?', a: 'No. The PDF is read into your browser’s memory and processed there. There is no upload request and no server-side copy.' },
      { q: 'Can I use these tools for confidential documents?', a: 'That is exactly what they are designed for. Verify once with the Network tab and you can rely on it.' },
      { q: 'Will merging or splitting reduce quality?', a: 'No. Pages are copied as structured data, not re-rendered, so content is identical. Only compression changes quality.' },
      { q: 'Why does compression not shrink my PDF?', a: 'If the file is already optimised, or contains only text and vectors, there is little to remove. The tool reports the real result.' },
    ],
  },
  'text-tools': {
    h1: 'Free text tools for writing, code and links',
    lede: 'Count words and characters, format and validate JSON, switch letter case and generate static QR codes — instantly, without your text leaving the page.',
    intro: [
      'Text utilities are the quiet workhorses of everyday digital work: checking an essay against a word limit, pasting a truncated API response, fixing a heading typed in capitals, or making a QR code for a Wi-Fi network.',
      'Every tool here runs in JavaScript on your device. That matters more than it sounds: people paste configuration files, unpublished drafts and sometimes credentials into text tools, and most of them upload what you paste.',
    ],
    sections: [
      {
        h2: 'What each tool is for',
        list: [
          'Word Counter — essays, scripts, blog posts and speaking time',
          'Character Counter — platform limits for posts, meta descriptions, ads and SMS',
          'JSON Formatter — beautify, minify and validate JSON with error locations',
          'Case Converter — sentence, title, camel, snake and kebab case at once',
          'QR Code Generator — static codes for links, text, Wi-Fi and email',
        ],
      },
      {
        h2: 'Honest limits',
        body: [
          'Word counts assume space-separated languages. JSON validation is strict — comments and trailing commas are rejected by design. Case conversion cannot identify proper nouns, so proofread names and acronyms. QR codes are static: they cannot be edited after printing, and long content produces dense codes that are harder to scan.',
        ],
      },
    ],
    faqs: [
      { q: 'Is the text I paste stored or logged?', a: 'No. It is processed in memory in your browser and never transmitted or saved.' },
      { q: 'Do the QR codes expire?', a: 'No. The data is encoded directly in the image with no redirect service.' },
      { q: 'Can I use these tools offline?', a: 'Once the page has loaded it will keep working, though a fresh visit needs a connection for the page itself.' },
    ],
  },
  calculators: {
    h1: 'Free calculators with the working shown',
    lede: 'Exact age, percentages and date durations — with the arithmetic explained so you can check the answer rather than trust it.',
    intro: [
      'A calculator is only useful if you can see how it reached the number. Each calculator here shows its method alongside the result, whether that is calendar-month age arithmetic or the difference between percentage and percentage-point changes.',
      'These are global tools: dates use your device’s locale and time zone, and nothing assumes a particular country.',
    ],
    sections: [
      {
        h2: 'Available calculators',
        list: [
          'Age Calculator — exact age, total days lived and next birthday countdown',
          'Percentage Calculator — percent of a number, one number as a percent of another, and percentage change',
          'Date Duration Calculator — days, weeks, months and weekdays between two dates',
        ],
      },
      {
        h2: 'How accurate are they?',
        body: [
          'Calculations use the same calendar arithmetic as date libraries: complete years, then complete months, then days, borrowing from the previous month when needed. Leap years are handled explicitly, including 29 February birthdays.',
          'Time zones and daylight saving never change the result because each date is treated as a whole calendar day. Where a result depends on local conventions — public holidays, for example — the tool states its assumption.',
        ],
      },
    ],
    faqs: [
      { q: 'Can I use these calculators offline?', a: 'Yes, once the page has loaded, the maths runs locally in JavaScript.' },
      { q: 'Do you save the dates I enter?', a: 'No. Inputs stay in your browser tab and disappear when you close it.' },
      { q: 'Are the results exact?', a: 'They follow standard calendar conventions and are exact within those conventions. Where a convention matters — such as a 29 February birthday — the tool explains the rule it applied.' },
    ],
  },
  pk: {
    h1: 'Pakistan calculators with sources and review dates',
    lede: 'Estimate salaried income tax, zakat and household electricity bills using published FBR and NEPRA figures — with assumptions stated plainly.',
    intro: [
      'Money calculators are only trustworthy if you can see where the numbers come from. Every tool in this section names its source, shows the slab or tariff it applied, states what it ignores and carries a last-reviewed date.',
      'These are estimates for planning, not official assessments. Tax law changes with each Finance Act, electricity tariffs are revised by NEPRA, and metal prices move daily — so each tool tells you what to verify and where.',
    ],
    sections: [
      {
        h2: 'What each calculator covers',
        list: [
          'Salary Tax Calculator — salaried slabs for Tax Year 2026 and Tax Year 2027, including the surcharge rules',
          'Zakat Calculator — 2.5% on cash, gold, silver, investments and receivables, with gold and silver nisab',
          'Electricity Bill Calculator — protected, unprotected and lifeline slabs, fixed charges per kW and GST',
        ],
      },
      {
        h2: 'Sources used',
        body: [
          'Income tax figures follow the First Schedule of the Income Tax Ordinance 2001 as amended by the Finance Act, summarised from public FBR guidance. Electricity rates follow S.R.O. 279(I)/2026, notified 12 February 2026, implementing NEPRA’s residential tariff decision for all DISCOs and K-Electric.',
          'Every page names its tax year or billing period, because a rate without a period is meaningless.',
        ],
      },
      {
        h2: 'Important limitations',
        list: [
          'Not affiliated with FBR, NEPRA or any electricity distribution company',
          'Estimates ignore tax credits, exemptions, arrears, meter rent and DISCO-specific charges',
          'Rates must be checked against the official notification before you file or pay',
          'Zakat is a religious obligation with scholarly differences — the tool is a planning aid, not a ruling',
        ],
      },
    ],
    faqs: [
      { q: 'Are these official FBR or NEPRA calculators?', a: 'No. They are independent estimators built from published rates. FBR, NEPRA and your DISCO are the authoritative sources.' },
      { q: 'How current are the rates?', a: 'The tax and electricity figures were last verified on 30 December 2026 against the Finance Act slabs and S.R.O. 279(I)/2026. Each page shows its own review date.' },
      { q: 'Why does my bill or payslip differ?', a: 'Payroll applies credits and projections; bills include fuel adjustments, arrears and local charges. Both tools explain which components they include and which they do not.' },
      { q: 'Is my financial information private?', a: 'Yes — all calculations run in your browser. No income, asset or consumption figures are transmitted or stored.' },
    ],
  },
}
