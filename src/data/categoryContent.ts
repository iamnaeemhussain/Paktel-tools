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
          'Social size presets — Instagram posts, YouTube thumbnails, Facebook covers and WhatsApp profile pictures',
          'Effects and cleanup — blur, pixelate, grayscale, filters, watermark and circle crops',
          'Metadata tools — read EXIF before sharing, or strip GPS coordinates entirely',
          'Base64, colour picker, palette extraction and image comparison for design work',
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
          'Organise — extract, remove or reorder pages, crop margins, add page numbers',
          'Annotate — watermark, insert text or place a signature image',
          'Extract text — PDF to plain text, Markdown or HTML',
          'Metadata — inspect, edit or remove the author and software details',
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
          'Clean-up tools — remove duplicates, blank lines, extra spaces or HTML markup',
          'Extractors — pull emails, links and numbers out of messy text',
          'Data converters — JSON to CSV or YAML, CSV to JSON, XML formatting',
          'Developer text — base64, URL encoding, HTML entities and Markdown rendering',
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
          'Money maths — loan, mortgage, car finance, compound interest, savings, markup and profit margin',
          'Everyday sums — discount, GST, reverse GST, tip splitting and fuel cost',
          'Health and work — BMI, working days and hourly-to-salary conversion',
          'Converters — length, weight, area, volume, speed, pressure, energy, data and temperature',
          'Utility — number to words, Roman numerals, random numbers and time-zone conversion',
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
  'developer-tools': {
    h1: 'Developer tools that run in the browser tab',
    lede: 'Hash text, decode JWTs, test regular expressions, convert colours and generate test data — without installing a CLI or pasting secrets into a random website.',
    intro: [
      'Small developer tasks have a habit of interrupting real work: you need the SHA-256 of a string, a quick look inside a JWT, or a regex that actually matches. Most online options exist to collect data, and many send whatever you paste to their server.',
      'Every tool here is plain JavaScript running in your tab. Hashing uses the Web Crypto API (with a JavaScript MD5 for the legacy case), and nothing is logged, stored or transmitted.',
    ],
    sections: [
      {
        h2: 'What you can do here',
        list: [
          'Generate MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes of any text',
          'Decode a JWT header and payload and check its expiry',
          'Test JavaScript regular expressions with live match highlighting',
          'Convert colours between HEX, RGB and HSL',
          'Turn a JSON sample into TypeScript interfaces',
          'Diff two texts line by line',
          'Explain a cron schedule in plain English',
          'Generate UUIDs and strong passwords',
        ],
      },
      {
        h2: 'Security notes worth repeating',
        body: [
          'Decoding a JWT is not verifying one. Anyone can read or forge the payload, so only trust a token after your server has checked the signature with the signing key. The same applies to base64: it is an encoding, not encryption.',
          'MD5 and SHA-1 are unsuitable for passwords or signatures. They remain useful as file checksums where collision resistance is not a security requirement.',
        ],
      },
      {
        h2: 'Why browser-side tools are a good fit',
        body: [
          'Hashes, UUIDs and decoders are deterministic, tiny operations. Running them locally removes any reason to trust a third party with your tokens or keys, and it works offline once the page has loaded.',
        ],
      },
    ],
    faqs: [
      { q: 'Is my JWT sent anywhere?', a: 'No. The token is split and base64-decoded in your browser. You can confirm this in your browser’s Network tab.' },
      { q: 'Can these tools replace a command-line?', a: 'For one-off checks, yes. For scripted, repeatable work a CLI or your language’s standard library is still the better tool.' },
      { q: 'Which hash should I use?', a: 'SHA-256 for integrity checks and signatures, MD5 only where you need compatibility with existing checksums, and a dedicated password hash (bcrypt, scrypt, Argon2) for storing passwords.' },
      { q: 'Are the generated UUIDs and passwords random enough?', a: 'They use crypto.randomUUID and crypto.getRandomValues, which are cryptographically secure random sources provided by your browser.' },
    ],
  },
  'audio-tools': {
    h1: 'Audio tools that never upload your recording',
    lede: 'Convert WAV, M4A and video audio to MP3, trim a voice note, join clips or record from your microphone — with a real MP3 encoder running in the tab.',
    intro: [
      'Audio conversion is usually the moment a private recording — a meeting, a voice memo, a call — becomes someone else’s stored file. That is unnecessary for the formats browsers can already decode.',
      'These tools decode audio with the Web Audio API and re-encode it with LAME compiled to JavaScript. The result is an ordinary MP3 or WAV file produced on your own device.',
    ],
    sections: [
      {
        h2: 'Common jobs',
        list: [
          'WAV or M4A to MP3 — for podcast hosts, messaging apps and car stereos',
          'MP3 to WAV — for editing software that prefers uncompressed audio',
          'Trim — cut a recording down to the part worth keeping',
          'Join — merge several takes into one file',
          'Speed and volume — make a quiet or slow recording usable',
          'Voice recording — capture a note without installing anything',
        ],
      },
      {
        h2: 'How long will it take?',
        body: [
          'Encoding runs on your CPU, so speed depends on the device. A modern laptop converts several minutes of audio in seconds; a phone may take closer to real time. Video audio extraction that cannot be decoded directly falls back to real-time recording, which is slower but works.',
        ],
      },
      {
        h2: 'Formats and quality',
        body: [
          'The browser decides which input formats are readable: MP3, WAV, M4A/AAC, OGG and FLAC are widely supported. MP3 output uses the bitrate you choose, and WAV output is uncompressed 16-bit PCM, which is much larger but lossless.',
        ],
      },
    ],
    faqs: [
      { q: 'Is my audio uploaded?', a: 'No. The file is read into memory, decoded and re-encoded in your browser. There is no upload endpoint.' },
      { q: 'Does converting to MP3 reduce quality?', a: 'Yes. MP3 is lossy, so some detail is discarded. At 192 kbps and above most listeners cannot tell the difference, but converting back to WAV will not restore it.' },
      { q: 'Can I edit audio on a phone?', a: 'Yes, though long files are slower and memory-limited on mobile. Keep the tab in the foreground while encoding.' },
      { q: 'Why did my file fail to decode?', a: 'Browsers only support the codecs they ship with. Some M4A files with copy protection, and some exotic or lossless codecs, cannot be decoded at all.' },
    ],
  },
  'video-tools': {
    h1: 'Video tools that keep your footage on your device',
    lede: 'Trim a clip, shrink it for messaging or remove the audio track. Video is processed frame by frame in your browser, with no upload and no watermark.',
    intro: [
      'Video files are the largest, most personal things we send: family recordings, screen captures, site footage. Uploading them to a converter means trusting an unknown server with the whole file just to cut off the first ten seconds.',
      'These tools draw frames to a canvas and record them with MediaRecorder, so the encoding happens in your tab. Output is WebM in Chrome and Firefox, and MP4 where the browser supports recording it.',
    ],
    sections: [
      {
        h2: 'What each tool is for',
        list: [
          'Video Trimmer — keep one segment, drop the rest',
          'Video Compressor — lower resolution and bitrate for sharing',
          'Mute Video — remove the audio track entirely',
          'Video to MP3 or WAV — pull out the sound',
          'Video Metadata Viewer — check duration, resolution and size',
        ],
      },
      {
        h2: 'Why processing takes as long as the video',
        body: [
          'MediaRecorder encodes in real time: a two-minute clip takes about two minutes. Native desktop software can go faster by using hardware encoders, which browsers do not expose for this workflow. Keep the tab in the foreground so the browser does not throttle it.',
        ],
      },
      {
        h2: 'Honest limits',
        body: [
          'Re-encoding is lossy, so the output is not byte-identical to the source even for a simple trim. Output size is not guaranteed to be smaller than the input, and some codecs (notably those inside AVI or MKV) cannot be decoded by browsers at all.',
        ],
      },
    ],
    faqs: [
      { q: 'Is my video uploaded?', a: 'No. It is decoded by your browser and re-recorded locally. Nothing is transmitted.' },
      { q: 'What output format do I get?', a: 'Usually WebM with VP9/Opus, because that is what Chrome and Firefox can record. Safari may produce MP4. Check the file extension you download.' },
      { q: 'Can I keep the original quality?', a: 'Not exactly. Any trim or compression re-encodes the video. Where quality matters most, use a native editor.' },
      { q: 'Why does the tab need to stay open?', a: 'Encoding runs in the page. If the tab is backgrounded, browsers throttle timers and frame delivery, which corrupts the output.' },
    ],
  },
  'document-tools': {
    h1: 'Document tools for text, tables and clean PDF output',
    lede: 'Turn plain text into a printable PDF and open CSV data as a sortable table — with the documents never leaving your device.',
    intro: [
      'Not every document task needs a full office suite. Sometimes you simply need a tidy PDF from a block of text, or a quick look at a CSV export before it goes into a system.',
      'These tools build documents with pdf-lib and parse data in JavaScript, all inside the browser tab.',
    ],
    sections: [
      {
        h2: 'Tools in this category',
        list: [
          'Text to PDF — a formatted, paginated document with optional page numbers',
          'CSV Viewer — search, sort and export tabular data',
        ],
      },
      {
        h2: 'About the generated PDFs',
        body: [
          'Text is typeset with the built-in Helvetica font, wrapped to the page width and flowed across pages. Because the standard PDF fonts are Latin-only, Urdu, Arabic and emoji are rejected with a clear message rather than producing a broken file with blank boxes.',
        ],
      },
      {
        h2: 'Working with CSV',
        body: [
          'The viewer handles quoted fields, embedded delimiters and line breaks inside quotes, which are the cases where naive splitting goes wrong. Values stay as text, so leading zeros are preserved.',
        ],
      },
    ],
    faqs: [
      { q: 'Are my documents uploaded?', a: 'No. Text and CSV data are processed in the browser and never sent to a server.' },
      { q: 'Can I use non-English text in the PDF?', a: 'Not with the built-in font. Urdu and Arabic require an embedded Unicode font, which this tool does not include.' },
      { q: 'Does the CSV viewer edit my file?', a: 'No. It is a preview: you edit the text in the box and the table updates. Export JSON or filtered CSV when you are done.' },
      { q: 'Are there page limits?', a: 'Text flows onto as many A4 or Letter pages as needed. Extremely long documents are limited by your device’s memory.' },
    ],
  },
  'qr-tools': {
    h1: 'QR code and barcode generators, drawn on your device',
    lede: 'Create QR codes for Wi-Fi, contacts, calls, SMS, WhatsApp, locations and events — plus EAN-13, UPC-A and CODE128 barcodes you can print.',
    intro: [
      'A QR code is just text in a square. The interesting part is the payload format: WiFi: for networks, VCARD for contacts, tel: for calls, wa.me for WhatsApp. Each format has rules, and getting one character wrong produces a code that scans but does nothing useful.',
      'These generators build the payload correctly, validate barcode check digits, and render the result locally as a PNG or SVG you can download.',
    ],
    sections: [
      {
        h2: 'Which QR code do I need?',
        list: [
          'Wi-Fi — guests join without typing a password',
          'vCard — scanning saves your contact details',
          'WhatsApp — opens a chat with your number and a draft message',
          'Phone, SMS and email — pre-fills the dialler or mail app',
          'Location — opens a map at your coordinates',
          'Event — adds a calendar entry with title, time and place',
        ],
      },
      {
        h2: 'Printing tips',
        body: [
          'Use a high error-correction level and a generous margin for print. Keep the code at least 2 cm wide on paper, test it with two different phones, and avoid placing it on a curved or reflective surface.',
          'Very long payloads produce dense codes that older phones struggle to read. For contacts, include only the fields you actually need.',
        ],
      },
      {
        h2: 'Barcodes and licensing',
        body: [
          'EAN-13, UPC-A and CODE128 barcodes include validation: retail formats require a correct check digit, and the generator refuses invalid numbers rather than producing a barcode that will fail at the till. Generating a barcode does not grant a GS1 prefix licence for commercial products.',
        ],
      },
    ],
    faqs: [
      { q: 'Do the QR codes expire?', a: 'No. They encode data directly, so there is no redirect service and no expiry. The code keeps working as long as the data it contains is still valid.' },
      { q: 'Are my Wi-Fi passwords uploaded?', a: 'No. The QR payload is built and rendered in your browser. Nothing is sent anywhere, which is also why there is no scan history.' },
      { q: 'Can I use these barcodes on products I sell?', a: 'The image is yours, but retail barcodes need a company prefix licensed from GS1, and retailers usually require registration. Check the rules before printing packaging.' },
      { q: 'Why does my EAN-13 code show an error?', a: 'EAN-13 needs 12 or 13 digits with a valid check digit. If you do not have a check digit, let the generator calculate it by entering the first 12 digits.' },
    ],
  },
  'archive-tools': {
    h1: 'Create and open ZIP files without installing anything',
    lede: 'Compress a folder of files into one archive, or look inside a ZIP before extracting what you need. File names and contents stay on your device.',
    intro: [
      'ZIP is the format every operating system, email filter and upload portal understands. It is also the format people are most often asked to produce at the last minute, on a computer that may not have archive software installed.',
      'These tools use JSZip in the browser tab. You can add individual files or an entire folder, choose a compression level, and open an existing archive to see exactly what is inside.',
    ],
    sections: [
      {
        h2: 'How much will ZIP compress?',
        list: [
          'Text, CSV, JSON and source code: often 60–90% smaller',
          'Scanned PDFs and Office documents: modest gains, already compressed internally',
          'JPEG, PNG, MP3 and MP4: almost no gain, because the data is already compressed',
        ],
      },
      {
        h2: 'Opening archives safely',
        body: [
          'Files are extracted into browser memory, not written to your disk until you download them. Encrypted or password-protected archives are not supported, and the tool does not run anything inside the archive.',
        ],
      },
      {
        h2: 'Practical limits',
        body: [
          'Archives are limited by your device’s available memory rather than by a server quota. Very large archives, or archives containing thousands of tiny files, are slower on phones than on a desktop.',
        ],
      },
    ],
    faqs: [
      { q: 'Are my files uploaded?', a: 'No. Files are zipped and unzipped in browser memory with JSZip.' },
      { q: 'Can I password-protect a ZIP?', a: 'Not with this tool. Encrypted archive creation needs a native library that is not included, and password-protected archives cannot be opened here either.' },
      { q: 'Why is my ZIP barely smaller?', a: 'Photos, videos, MP3s and modern PDFs are already compressed. ZIP cannot shrink what is already dense.' },
      { q: 'Does the folder upload work in every browser?', a: 'Folder selection works in Chrome and Edge. Firefox and Safari let you add multiple files but not a whole folder at once.' },
    ],
  },

}
