import { TOOLS, type ToolMeta } from './tools'
import type { ToolContent } from './toolContent'

/** How the work is actually done, per category. */
const MECHANIC: Record<string, string> = {
  'image-tools':
    'The file is read from your disk, decoded by the browser’s image decoder, drawn onto an offscreen canvas, and re-encoded with the browser’s own encoder. That is the same pipeline native photo software uses, minus the installation.',
  'pdf-tools':
    'PDF.js parses the document and pdf-lib rewrites it. Pages, fonts and embedded images are copied object by object, so the output is a real PDF that any reader can open.',
  'text-tools':
    'The text sits in a JavaScript string in page memory. Each tool applies a defined transformation — a case rule, a regular expression, a parser — and shows the result immediately.',
  'calculators':
    'The formula is evaluated in JavaScript with the numbers you enter. Where a result depends on a convention (month lengths, compounding, rounding), the assumption is stated next to the answer.',
  'pk':
    'The rates and slabs are embedded in the page with their source and review date, and the arithmetic is applied step by step so you can follow how the total was reached.',
  'developer-tools':
    'Hashing uses the Web Crypto API (with a JavaScript MD5 for legacy checksums), decoding uses base64 and JSON parsing, and regular expressions run on the browser’s own engine.',
  'audio-tools':
    'The Web Audio API decodes your file into raw samples. Changes are applied with an OfflineAudioContext, and the result is encoded to MP3 by the LAME encoder compiled to JavaScript, or written out as uncompressed WAV.',
  'video-tools':
    'Frames are drawn to a canvas, audio is routed through the Web Audio graph, and MediaRecorder captures the combined stream. Encoding therefore happens in real time, on your CPU.',
  'document-tools':
    'Text is measured, wrapped and typeset with pdf-lib’s built-in fonts, while tabular data is parsed character by character so quoted fields and line breaks stay intact.',
  'qr-tools':
    'The payload is assembled according to the format’s specification (Wi-Fi, vCard, tel, geo, VEVENT), then encoded into modules by a QR or barcode library and drawn as an image.',
  'archive-tools':
    'JSZip builds and reads the archive in memory: file names, CRCs and DEFLATE streams are handled in JavaScript, and nothing is written to disk until you download it.',
}

/** Where the data goes, per category — deliberately worded differently from the mechanic. */
const PRIVACY: Record<string, string> = {
  'image-tools': 'Your photo is never transmitted. There is no upload endpoint in this project to transmit it to.',
  'pdf-tools': 'The document is never transmitted. Contracts, IDs and scans stay in your browser tab.',
  'text-tools': 'What you paste is never transmitted, logged or stored after you close the tab.',
  'calculators': 'The figures you type are not logged. Nothing is sent to a server, and no profile is built.',
  'pk': 'Your income, assets and bill details are not logged or transmitted.',
  'developer-tools': 'Tokens, keys and strings you paste are processed locally and are not logged.',
  'audio-tools': 'Recordings and files stay on your device; the microphone is only opened while you are recording.',
  'video-tools': 'Footage is never uploaded. The whole file is decoded and re-recorded inside this tab.',
  'document-tools': 'Your text and tabular data are never uploaded or retained.',
  'qr-tools': 'The payload — including any Wi-Fi password — is generated and rendered locally.',
  'archive-tools': 'File names and contents stay on your device; nothing is uploaded to be zipped.',
}

const USES: Record<string, string[]> = {
  'image-tools': ['Preparing photos for a job portal, exam form or visa application with a strict file-size limit.', 'Sharing pictures with people whose phones or apps cannot open the original format.', 'Publishing web images that load quickly without a visible quality drop.'],
  'pdf-tools': ['Submitting a document to a portal that only accepts PDFs, or rejects files above a size limit.', 'Sending only the pages someone needs instead of a whole scanned bundle.', 'Producing a cleaner copy for printing, signing or archiving.'],
  'text-tools': ['Cleaning data pasted from a spreadsheet, chat or website before it goes into another tool.', 'Preparing copy for a CMS, an email campaign or a code file with consistent formatting.', 'Checking text length, structure or duplicates before publishing.'],
  'calculators': ['Checking a number before you commit to a purchase, loan or invoice.', 'Understanding how a figure was produced so you can explain it to someone else.', 'Comparing two scenarios side by side using the same formula.'],
  'pk': ['Checking a monthly obligation before payday, using the rates published by the relevant authority.', 'Understanding how a figure is built up so you can query an unexpected bill.', 'Planning ahead with explicit assumptions you can change.'],
  'developer-tools': ['Debugging a token, checksum or regular expression without opening a terminal.', 'Generating test data such as UUIDs, hashes or passwords during development.', 'Explaining a technical value to a teammate in a readable form.'],
  'audio-tools': ['Turning a phone recording into a format a podcast host or messaging app accepts.', 'Trimming a voice note to the useful part before sharing it.', 'Making a quiet recording audible without professional software.'],
  'video-tools': ['Cutting a long recording down to the section you need to send.', 'Reducing a video so it can be sent over WhatsApp or email.', 'Removing audio from a video that should be silent.'],
  'document-tools': ['Turning notes into a printable, shareable PDF without a word processor.', 'Inspecting a CSV export before importing it into a system.', 'Producing a clean deliverable from plain text.'],
  'qr-tools': ['Printing a Wi-Fi code for guests instead of dictating a password.', 'Putting a contact card, menu link or event on a poster or business card.', 'Labelling products with a scannable retail barcode.'],
  'archive-tools': ['Sending many files as one attachment that some portals require.', 'Looking inside a downloaded ZIP before extracting everything.', 'Bundling a folder of documents with meaningful file names.'],
}

const FREE_NOTE: Record<string, string> = {
  default: 'It is free to use, with no account, no watermark and no daily limit.',
  calculators: 'It is free, needs no account, and puts no limit on how often you use it.',
  pk: 'It is free to use and needs no account; your figures are never stored or reported.',
  'developer-tools': 'It is free, needs no account, and puts no limit on how many values you check.',
  'text-tools': 'It is free, needs no account, and puts no limit on how much text you process.',
}

const FALLBACK_MECHANIC = 'The transformation runs in JavaScript inside this tab, so the result appears without a round trip to a server.'
const FALLBACK_PRIVACY = 'Nothing you enter is transmitted, logged or stored after you close the page.'
const FALLBACK_USES = ['Finishing a small task without installing software.', 'Working on a device where you cannot install anything.', 'Handling content you would rather not send to a stranger’s server.']

function relatedFor(tool: ToolMeta): string[] {
  const same = TOOLS.filter((t) => t.category === tool.category && t.slug !== tool.slug)
  if (same.length <= 4) return same.map((t) => t.slug)
  const step = Math.max(1, Math.floor(same.length / 4))
  return [0, 1, 2, 3].map((i) => same[Math.min(same.length - 1, i * step)].slug)
}

/** The four-step flow differs by what the tool actually does. */
const STEP_FLOW: Record<string, (detail: string) => string[]> = {
  default: () => [
    'Add your input above — nothing is uploaded, so there is no queue and no file-size round trip.',
    'Set the options you need, then check the preview before you run it.',
    'Run the tool and review the result.',
    'Download or copy the result into whatever you are working on.',
  ],
  'image-tools': () => [
    'Drop an image above, or click to choose one from your device.',
    'Pick the format, quality or size you need and compare the preview.',
    'Run the conversion and check the before and after sizes.',
    'Download the file — the original on your disk is untouched.',
  ],
  'pdf-tools': () => [
    'Choose the PDF (or several, if the tool accepts more than one).',
    'Select the pages or options you want to keep, rotate, annotate or export.',
    'Run the tool and check the page count and preview.',
    'Download the new PDF. Your original is left exactly as it was.',
  ],
  'text-tools': () => [
    'Paste or type your text into the box above.',
    'Choose the transformation or conversion you need.',
    'Check the output against the sample you had in mind.',
    'Copy the result — nothing is stored once you clear the box or close the tab.',
  ],
  'developer-tools': () => [
    'Paste the token, string or value you want to work with.',
    'Choose the algorithm, format or options.',
    'Read the output and the explanation shown beside it.',
    'Copy the result. Nothing you paste is logged or transmitted.',
  ],
  calculators: () => [
    'Enter your figures in the fields above.',
    'Check the assumptions printed next to the result — rates, terms and rounding.',
    'Read the result, including any breakdown the calculator shows.',
    'Change one input at a time to compare scenarios; nothing is saved between visits.',
  ],
  pk: () => [
    'Enter your income, assets or bill details above.',
    'Check the rate year and the source note shown with the result.',
    'Read the slab-by-slab breakdown rather than only the total.',
    'Adjust an input to compare scenarios — no figure is stored or reported anywhere.',
  ],
  'audio-tools': () => [
    'Choose an audio file, or record one if the tool has a recorder.',
    'Set the target format, bitrate or trim points.',
    'Wait for the local encode to finish — longer clips take proportionally longer.',
    'Play the preview, then download the new audio file.',
  ],
  'video-tools': () => [
    'Choose a video file your browser can decode.',
    'Choose the trim points, quality or output type.',
    'Leave the tab in the foreground while it re-records — this happens in real time.',
    'Play the preview, then download the result.',
  ],
  'qr-tools': () => [
    'Fill in the fields for the payload you need (network, contact, link, event).',
    'Check the preview for scanning distance and quiet zone.',
    'Choose the output size and format — PNG for screens, SVG for print.',
    'Download the code and scan it once with a phone before you print or publish it.',
  ],
  'archive-tools': () => [
    'Add the files or folders you want to bundle or unpack.',
    'Set the options — compression level, ordering or file names.',
    'Let the archive build in memory; nothing is written until you download.',
    'Download the ZIP (or the extracted files) and check the contents.',
  ],
  'document-tools': () => [
    'Paste your text or choose the CSV file you want to inspect.',
    'Set the page, font or delimiter options.',
    'Check the preview before exporting.',
    'Download the PDF or copy the table you need.',
  ],
}

const FALLBACK_SUPPORT = {
  formats: 'Input and output depend on the tool; the interface states the accepted formats next to the file picker.',
  browser: 'Works in current Chrome, Edge, Firefox and Safari. Where a browser cannot do the work, the page says so instead of failing silently.',
  sizes: 'Limited by your device’s memory rather than by an upload quota.',
}

const FALLBACK_TROUBLE = [
  'If nothing happens, reload the page and try a smaller input to isolate the problem.',
  'If the output looks wrong, compare it with the original before you delete anything.',
  'If a browser feature is unavailable, try a current version of Chrome, Edge, Firefox or Safari.',
]

/** Formats, browser requirements and troubleshooting, per category. */
const SUPPORT: Record<string, { formats: string; browser: string; sizes: string }> = {
  'image-tools': {
    formats:
      'Input: JPG, PNG, WebP, AVIF, BMP, GIF, SVG and HEIC (decoded by the browser or a WebAssembly decoder). Output: JPG, PNG or WebP, whichever this tool produces — the format is shown next to the download button.',
    browser:
      'Works in Chrome, Edge, Firefox and Safari 16.4+. Encoding to WebP needs a browser that can encode it (all current Chrome, Edge and Safari builds); AVIF export is not offered because browser support is still uneven.',
    sizes: 'Phones handle 20–40 photos per batch comfortably. Anything above roughly 40 megapixels hits the canvas limit of some mobile browsers and the tool says so.',
  },
  'pdf-tools': {
    formats:
      'Input: PDF 1.4 to 2.0, including scanned documents. Output: a standard PDF that opens in Adobe Reader, Preview, Chrome and mobile viewers. Images added to a PDF may be JPG, PNG or WebP.',
    browser:
      'Works in current Chrome, Edge, Firefox and Safari. Password-protected PDFs are refused with a message rather than failing silently, because decryption is not implemented.',
    sizes: 'Documents of tens of megabytes are fine on a desktop. Very large scans on a phone can exhaust memory; the page reports an error instead of producing a half-written file.',
  },
  'text-tools': {
    formats:
      'Input: plain UTF-8 text, pasted or typed. Nothing binary is accepted. Output: text you copy, or a file where the tool offers a download.',
    browser: 'Works everywhere, including older browsers — this is the lightest group of tools on the site.',
    sizes: 'Text up to a few million characters is practical. The box shows the live count so you can see when you are approaching a heavy payload.',
  },
  'developer-tools': {
    formats: 'Input: text — JSON, JWTs, hex, Base64, hashes, regular expressions, timestamps. Output: text, copyable in one click.',
    browser:
      'Works in current browsers. SHA and PBKDF2 hashing use the Web Crypto API, which requires a secure context (HTTPS or localhost).',
    sizes: 'No practical limit for the strings these tools handle. Hashing runs on one thread, so a multi-megabyte paste will take a moment.',
  },
  calculators: {
    formats: 'No files. These tools take numbers and dates and return figures with the formula or assumption shown beside them.',
    browser: 'Works in every browser, including older phones, because there is no canvas or file API involved.',
    sizes: 'Not applicable — input is a handful of numbers.',
  },
  pk: {
    formats: 'No files. These tools take income, asset and bill figures and return a breakdown by slab or unit.',
    browser: 'Works in every browser. Figures are embedded in the page, so no live data is fetched.',
    sizes: 'Not applicable.',
  },
  'audio-tools': {
    formats:
      'Input: whatever the browser can decode — WAV, MP3, M4A/AAC, OGG, FLAC and the audio track of many video files. Output: MP3 (LAME encoder) or WAV (16-bit PCM).',
    browser:
      'Needs the Web Audio API, which every current browser has. Recording needs microphone permission and a secure context. Safari supports decoding and MP3 output.',
    sizes: 'Encoding runs on one thread: a five-minute track takes a few seconds to convert, longer on a phone. Files over roughly 100 MB may hit memory limits.',
  },
  'video-tools': {
    formats:
      'Input: MP4 (H.264/AAC) and WebM, plus anything the browser can decode. Output: WebM (VP9/Opus) or MP4, whichever the browser’s MediaRecorder offers.',
    browser:
      'Needs MediaRecorder, available in current Chrome, Edge, Firefox and Safari. Some AVI and MKV files cannot be decoded by a browser and are refused with an explanation.',
    sizes: 'Processing is real time — a two-minute clip takes about two minutes. Keep the tab in the foreground; mobile browsers pause background tabs.',
  },
  'document-tools': {
    formats:
      'Input: plain text, Markdown and CSV. Output: a PDF typeset with the built-in Latin fonts, or a table you can copy.',
    browser:
      'Works in current browsers. The PDF font limitation means Urdu, Arabic, Chinese and emoji are rejected rather than rendered as blanks.',
    sizes: 'Documents of a few hundred pages are practical. CSV files of tens of thousands of rows render, but scrolling gets heavy above that.',
  },
  'qr-tools': {
    formats: 'Input: text fields for the payload. Output: PNG for screens and messaging, or SVG for print, plus barcode formats EAN-13, UPC-A and CODE128.',
    browser: 'Works in every current browser; no camera access is required because scanning happens on your phone, not here.',
    sizes: 'Not applicable — output images are a few kilobytes.',
  },
  'archive-tools': {
    formats: 'Input: any files or folders, including nested folders. Output: a standard ZIP archive readable by Windows Explorer, macOS Archive Utility and unzip on Linux.',
    browser: 'Works in current browsers. Password-protected ZIPs cannot be opened — decryption is not implemented and the tool says so.',
    sizes: 'A few hundred megabytes is the practical ceiling, limited by device memory rather than by any upload quota.',
  },
}

const TROUBLE: Record<string, string[]> = {
  'image-tools': [
    'The preview is blank: the file may be a HEIC variant the decoder cannot read, or a CMYK JPG. Try another file, or convert it first.',
    'The download is larger than the original: you converted towards a lossless format. Go back to JPG or WebP for photographs.',
    'Colours look different after conversion: transparency may have been flattened, or a colour profile dropped. Keep PNG when alpha matters.',
  ],
  'pdf-tools': [
    'The file will not open: it is probably password-protected or corrupted. The page reports this instead of producing a broken PDF.',
    'Text is missing after compression: image mode rasterises pages, so the text becomes pixels. Use lossless mode if selectable text matters.',
    'The output is larger than the input: the PDF was already optimised. Re-compressing cannot recover size that is not there.',
    'Only some pages appear: check the page range syntax — 1-3,7 means pages one to three and page seven.',
  ],
  'text-tools': [
    'Counts look wrong: emoji and some scripts count as two UTF-16 units. The tool states which counting method it uses.',
    'Formatting is lost after pasting: rich text from Word or a browser is normalised to plain text on purpose.',
    'Nothing happens on a very large paste: give the browser a moment, and clear the box before pasting again.',
  ],
  'developer-tools': [
    'A hash looks different from another site’s: check the algorithm and whether the input included a trailing newline.',
    'JWT decoding fails: the token may use an unusual encoding, or be truncated at the third segment.',
    'Regex testing returns nothing: check flags, and whether your pattern assumes multiline input.',
  ],
  calculators: [
    'The result differs from a bank or tax office: check the assumptions listed under the result — fees, rounding and rate year all change the answer.',
    'A field accepts a number but not a comma: enter plain digits; thousands separators are stripped automatically.',
    'Dates look off by a day: month lengths and time zones are handled explicitly; the note under the result states which convention was used.',
  ],
  pk: [
    'The figure differs from your payslip: the slab year, surcharge threshold and any employer-specific deductions change the total.',
    'The rate seems out of date: each calculator shows the source and the review date — confirm against the current Finance Act or tariff.',
    'Zero is shown where you expected a value: check the unit-slab or nisab field; the note explains what the calculator needs.',
  ],
  'audio-tools': [
    'Conversion fails: the browser could not decode the source file. Try WAV or MP3 as an input, or re-export from the original app.',
    'The recording is silent: check that the right microphone is selected and permission was granted for this site.',
    'The output sounds slow or fast: the sample rate could not be preserved for that file; convert from a WAV source instead.',
  ],
  'video-tools': [
    'Nothing happens for a long time: encoding is real time. Watch the progress value rather than reloading.',
    'The output has no audio: some browsers cannot capture audio from a video element; use “extract audio” instead of trimming.',
    'The result will not play in another app: WebM is not supported everywhere. Re-encode to MP4 where the browser offers it.',
  ],
  'document-tools': [
    'Non-Latin text is rejected: the built-in PDF fonts are Latin-only. Transcribe or use a word processor with embedded fonts.',
    'The CSV table is misaligned: the file probably uses a delimiter other than a comma; pick the right one in the options.',
    'Long lines overflow: wrap options are applied to text input only, not to CSV cells.',
  ],
  'qr-tools': [
    'The code will not scan: increase the size, and keep the white margin (quiet zone) around it.',
    'The Wi-Fi code fails: passwords containing spaces or symbols must be written exactly; hidden networks need the SSID typed manually.',
    'Barcode rejected: EAN-13 and UPC-A require a valid check digit, which the tool validates before drawing.',
  ],
  'archive-tools': [
    'The ZIP will not open elsewhere: the archive may exceed the 4 GB classic limit; split large folders into smaller archives.',
    'Extraction stops: the archive is probably password-protected or uses a compression method other than DEFLATE.',
    'File names look corrupted: the archive used a legacy encoding that is not UTF-8; rename after extracting.',
  ],
}

/** Formats/browser/size guidance plus troubleshooting, shared with hand-written pages. */
export function supportSections(tool: ToolMeta): { support: { formats: string; browser: string; sizes: string }; sections: ToolContent['sections'] } {
  const support = SUPPORT[tool.category] ?? FALLBACK_SUPPORT
  const trouble = TROUBLE[tool.category] ?? FALLBACK_TROUBLE
  return {
    support,
    sections: [
      {
        h2: 'Formats, sizes and browser support',
        body: [support.formats, support.browser, support.sizes],
      },
      {
        h2: 'Troubleshooting',
        body: [`If the ${tool.name} does not behave, these are the usual causes and fixes.`],
        list: trouble,
      },
    ],
  }
}

export function buildContent(tool: ToolMeta): ToolContent {
  const mechanic = MECHANIC[tool.category] ?? FALLBACK_MECHANIC
  const privacy = PRIVACY[tool.category] ?? FALLBACK_PRIVACY
  const uses = USES[tool.category] ?? FALLBACK_USES
  const detail = tool.detail ?? tool.description
  const { support } = supportSections(tool)
  const trouble = TROUBLE[tool.category] ?? FALLBACK_TROUBLE
  const limit = tool.limit ?? 'Results depend on the input, so check the output before you rely on it.'

  const steps = tool.steps ?? (STEP_FLOW[tool.category] ?? STEP_FLOW.default)(detail)
  const stepNote = tool.steps
    ? undefined
    : `One caveat before you rely on it: ${limit.charAt(0).toLowerCase()}${limit.slice(1)}`

  return {
    steps,
    stepNote,
    intro: [
      detail,
      `${privacy} ${FREE_NOTE[tool.category] ?? FREE_NOTE.default}`,
    ],
    sections: [
      {
        h2: `How the ${tool.name} works`,
        body: [mechanic],
      },
      {
        h2: 'When this tool helps',
        list: uses,
      },
      {
        h2: 'Limits worth knowing',
        body: [limit],
        list: [
          'Very large files are limited by your device’s memory, not by us.',
          'The tool does not store, log or analyse anything you paste or upload.',
          'If something looks wrong, reload the page and try a smaller input to isolate the problem.',
        ],
      },
      {
        h2: 'Formats, sizes and browser support',
        body: [support.formats, support.browser, support.sizes],
      },
      {
        h2: 'Troubleshooting',
        body: [`If the ${tool.name} does not behave, these are the usual causes and fixes.`],
        list: trouble,
      },
      {
        h2: 'Privacy and data handling',
        body: [
          privacy,
          'Because processing is local, the usual upload risks — retention, third-party access, accidental indexing — do not apply. The trade-off is that the work uses your battery and processor. Close the tab when you are done and everything in memory is released.',
        ],
      },
    ],
    faqs: [
      {
        q: `Is the ${tool.name} free?`,
        a: 'Yes. Every tool on Pak-Tel is free to use, with no sign-up, no watermark and no export limit.',
      },
      {
        q: 'Are my files or text uploaded to a server?',
        a: 'No. Processing happens in your browser. We do not operate an upload endpoint for this tool, so there is nothing to retain.',
      },
      {
        q: 'Does it work on a phone?',
        a: 'Yes — the interface is responsive and the processing runs in the mobile browser. Very large files may be limited by the phone’s available memory.',
      },
      {
        q: 'What are the limitations?',
        a: limit,
      },
    ],
    related: relatedFor(tool),
  }
}

/** Tool content generated from each tool's own metadata (used for tools without hand-written copy). */
export const AUTO_CONTENT: Record<string, ToolContent> = Object.fromEntries(
  TOOLS.filter((tool) => tool.detail || tool.limit).map((tool) => [tool.slug, buildContent(tool)]),
)
