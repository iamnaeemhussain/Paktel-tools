import type { QA } from '../components/ui/FAQ'

export type ToolContent = {
  steps: string[]
  /** Shown under the steps — used for the one honest caveat about the tool. */
  stepNote?: string
  intro: string[]
  sections: { h2: string; body?: string[]; list?: string[] }[]
  faqs: QA[]
  related?: string[]
}

export const TOOL_CONTENT: Record<string, ToolContent> = {
  'heic-to-jpg': {
    steps: [
      'Drag your HEIC photos into the box above, or click to browse. You can select up to 40 files at once.',
      'Choose a JPG quality — 80–90% balances sharpness with file size for sharing and printing.',
      'Wait a moment while each photo is decoded by the browser. Progress is shown per file.',
      'Download individual JPGs, or use “Download all as ZIP” to save the whole batch in one archive.',
    ],
    intro: [
      'iPhones save photos in HEIC by default because it stores the same picture in roughly half the space of JPG. The catch is compatibility: Windows, older Android phones, many web forms and most printers cannot open a HEIC file.',
      'This converter turns HEIC and HEIF photos into standard JPGs that open literally everywhere. Conversion is done by a WebAssembly build of the libheif decoder running inside your browser tab — the photo is read from your disk, decoded on your own processor, and handed back to you as a download.',
    ],
    sections: [
      {
        h2: 'Which formats are supported?',
        body: ['Input files with the .heic or .heif extension, and JPG files (which are simply re-saved at your chosen quality). Output is always baseline JPG.'],
        list: [
          'Single photos, Live Photo stills, and HEIC sequences exported as separate files',
          'iPhone, iPad and macOS originals at full resolution',
          'Batch conversion of up to 40 images per pass',
        ],
      },
      {
        h2: 'Limitations you should know',
        list: [
          'Only the primary still image is converted. The motion clip inside a Live Photo is not part of the JPG.',
          'Depth data, HDR gain maps and image editing history inside the HEIC container are discarded.',
          'Very large images (100 MP+) may run out of memory in a browser tab; convert those one at a time.',
          'A file with a .heic extension that is not actually HEIC will be rejected rather than guessed at.',
        ],
      },
      {
        h2: 'Why not just use an online converter?',
        body: [
          'Most “free online converters” upload your photos to a server. For holiday snapshots that may feel harmless, but the same sites are used for ID documents and family photos, and the copy on their disk does not disappear when you close the tab.',
          'Because this tool runs locally, it also works faster on large batches — there is no upload time and no queue. You can convert 30 photos on a plane with no Wi-Fi.',
        ],
      },
    ],
    faqs: [
      { q: 'Will the JPG be lower quality than the original?', a: 'JPG is a lossy format, so some detail is discarded. At 90% quality the difference is invisible at normal viewing and printing sizes. Use 95–100% if you intend to edit the file further.' },
      { q: 'Do the files get uploaded to your server?', a: 'No. The conversion happens in your browser using WebAssembly. You can confirm this with the Network tab in developer tools: converting a photo produces no upload request.' },
      { q: 'Is there a file size or daily limit?', a: 'There is no server limit because nothing is uploaded. Practical limits come from your device memory — batches of 20–40 typical phone photos work comfortably on modern hardware.' },
      { q: 'Can I convert JPG back to HEIC?', a: 'Not here. HEIC encoding is proprietary and not available in browsers. If you need smaller files, use our image compressor instead.' },
      { q: 'Can I stop iPhones creating HEIC files?', a: 'Yes: Settings → Camera → Formats → Most Compatible. New photos will be saved as JPG.' },
    ],
    related: ['image-compressor', 'image-resizer', 'png-to-jpg'],
  },

  'image-resizer': {
    steps: [
      'Select an image (JPG, PNG, WebP, AVIF or GIF) — up to 40 megapixels.',
      'Pick “Target file size” to hit a limit like 50 KB, or “Exact dimensions” to set precise pixel width and height.',
      'Adjust the quality slider if you want more control, then press resize.',
      'Compare the before and after previews and download the result.',
    ],
    intro: [
      'Upload forms are obsessed with file size. “Photo must not exceed 50 KB”, “signature under 20 KB”, “between 100 KB and 200 KB” — and the usual fix, dragging the quality slider to the bottom, produces a blurred mess that still gets rejected.',
      'This resizer works differently. In target-size mode it searches for the highest quality that fits your limit, and only reduces the pixel dimensions if the target genuinely cannot be reached otherwise. You always see the achieved size.',
    ],
    sections: [
      {
        h2: 'How target-size mode works',
        body: [
          'JPG compression is not linear. Cutting quality from 90% to 85% might save 30% of the file size; cutting from 50% to 45% might save almost nothing. The tool therefore runs a binary search over the quality range, keeping the best result that fits under your target.',
          'If even the minimum sensible quality is too large, it progressively reduces the output dimensions. When the target is physically unreachable without destroying the image, you get the closest practical result plus a warning explaining why.',
        ],
      },
      {
        h2: 'Recommended settings',
        list: [
          '50 KB for passport-style photos at 600 × 600 px',
          '100–200 KB for photos submitted to job portals at 1200 px wide',
          '20 KB for signatures — crop tightly, keep it small and high contrast',
          'WebP instead of JPG when the receiving system supports it; about 30% smaller at equal quality',
        ],
      },
      {
        h2: 'Limitations',
        body: [
          'PNG output ignores the quality slider because PNG is lossless — use JPG or WebP when size matters. Transparency is preserved in PNG and WebP, but flattened onto white in JPG. Resizing is destructive: keep your original file.',
        ],
      },
    ],
    faqs: [
      { q: 'Why is my output slightly over the target size?', a: 'Some images cannot reach a given size at any usable quality. In that case we return the smallest result that still looks acceptable and tell you the achieved size, rather than silently returning a corrupted image.' },
      { q: 'Does resizing reduce quality?', a: 'Saving as JPG re-encodes the image, which is lossy. Keep the original and work on a copy. If you need pixel-accurate work, use PNG output.' },
      { q: 'Can I resize to an exact pixel size?', a: 'Yes — switch to “Exact dimensions”. Aspect ratio is locked by default; unlock it if you deliberately want to stretch the image.' },
      { q: 'Are my images uploaded anywhere?', a: 'No. Decoding, resizing and encoding all happen on your device using the Canvas API.' },
    ],
    related: ['image-compressor', 'passport-photo-resizer', 'heic-to-jpg'],
  },

  'image-compressor': {
    steps: [
      'Select one or more images (JPG, PNG, WebP, AVIF, GIF).',
      'Set the quality slider — start at 75% and compare the preview.',
      'Optionally cap the maximum width so oversized phone photos are scaled down.',
      'Compress, then download each file or the whole batch as a ZIP.',
    ],
    intro: [
      'A modern phone photo is often 4–8 MB, which is far more than any website, email or chat app needs. Compressing it to a sensible size makes pages load faster and keeps inboxes under their attachment limits.',
      'This compressor gives you a quality slider with real numbers: before and after size per file, plus the total saving. It re-encodes to JPG on a canvas, so the result opens anywhere.',
    ],
    sections: [
      {
        h2: 'Choosing a quality level',
        list: [
          '90–95%: archival copies, almost indistinguishable from the original',
          '75–85%: the sweet spot for web uploads and email',
          '60–70%: thumbnails and previews where size matters more than detail',
          'Below 50%: visible blocking artefacts, especially in smooth gradients and skin tones',
        ],
      },
      {
        h2: 'What compression cannot do',
        body: [
          'If an image is already heavily compressed, re-compressing may even increase its size or add artefacts. The tool shows the true result rather than a promised percentage, and you can always keep the original.',
          'PNG files of screenshots and logos compress well by converting to JPG only if they have no transparency and no sharp text. For logos, keep PNG or use SVG.',
        ],
      },
    ],
    faqs: [
      { q: 'Does compressing remove EXIF data?', a: 'Yes. The canvas re-encode produces a clean file with no EXIF metadata, which also removes GPS coordinates — useful for photos you share publicly.' },
      { q: 'Is there a limit on how many files I can compress?', a: 'No hard limit; there is no server involved. Very large batches are limited only by your device memory.' },
      { q: 'Will the images be uploaded?', a: 'No. Compressing, previewing and downloading all happen locally.' },
    ],
    related: ['image-resizer', 'heic-to-jpg', 'png-to-jpg'],
  },

  'png-to-jpg': {
    steps: [
      'Select one or more PNG images.',
      'Pick a background colour — transparent areas are filled with it in the JPG.',
      'Set the JPG quality (90% is a good default).',
      'Convert, then download individually or as a ZIP.',
    ],
    intro: [
      'JPG has no alpha channel, so converting a PNG with transparency requires choosing what goes behind the image. This tool fills transparent areas with white by default, and lets you pick black or any custom colour instead.',
      'PNG is lossless, which is why screenshots and graphics saved as PNG are often several megabytes. Converting to JPG typically cuts size by 70–90% for photographic content.',
    ],
    sections: [
      {
        h2: 'When to convert and when to keep PNG',
        list: [
          'Convert to JPG: photographs, screenshots for email, images for upload forms that reject PNG',
          'Keep PNG: logos, icons, screenshots containing small text, anything that needs transparency',
        ],
      },
      {
        h2: 'Limitations',
        body: ['Transparency is permanently flattened. Sharp edges and text may show slight ringing artefacts at low quality settings. Keep the original PNG if you may need to edit the graphic later.'],
      },
    ],
    faqs: [
      { q: 'Which background should I choose?', a: 'White suits documents, forms and product photos. Black suits dark-theme graphics. Match the surface the image will appear on so the edges blend in.' },
      { q: 'Can I convert back to PNG later?', a: 'Yes, but the transparency will not return — once flattened, those pixels are solid colour.' },
      { q: 'Why is the JPG bigger than my PNG?', a: 'Rare, but possible for flat graphics with few colours, where PNG compresses extremely well. Keep the PNG in that case.' },
    ],
    related: ['jpg-to-png', 'webp-to-jpg', 'image-compressor'],
  },

  'jpg-to-png': {
    steps: [
      'Select one or more JPG images.',
      'Press convert — no quality setting is needed because PNG is lossless.',
      'Download individual PNGs or all of them as a ZIP archive.',
    ],
    intro: [
      'Converting JPG to PNG is useful when an application demands PNG, when you want to annotate an image repeatedly without adding more JPG artefacts at each save, or when you are rebuilding a graphic and need a lossless starting point.',
      'The conversion is a straight re-encode: every pixel of the JPG is preserved exactly as stored in a lossless PNG container.',
    ],
    sections: [
      {
        h2: 'What to expect',
        body: [
          'The PNG will typically be two to five times larger than the JPG, because JPG discards detail and PNG does not. Converting back to JPG later will lose a little more quality each round trip.',
          'JPG has no transparency, so the PNG will be fully opaque. There is no way to “add” transparency that was never stored.',
        ],
      },
    ],
    faqs: [
      { q: 'Does JPG to PNG improve quality?', a: 'No. The damage from JPG compression is already recorded in the pixels. PNG simply stops adding more loss — it does not restore detail.' },
      { q: 'Why did the file get bigger?', a: 'PNG is lossless, so it stores every pixel. For photographs that is much more data than a compressed JPG.' },
      { q: 'Is the conversion private?', a: 'Yes — it runs entirely in your browser with the Canvas API.' },
    ],
    related: ['png-to-jpg', 'webp-to-jpg', 'image-compressor'],
  },

  'webp-to-jpg': {
    steps: [
      'Select one or more WebP files.',
      'Choose the JPG quality — 90% keeps WebP’s detail while producing a universally accepted file.',
      'Convert and download individually or as a ZIP.',
    ],
    intro: [
      'WebP is excellent: roughly 25–35% smaller than JPG at the same visual quality, and supported by every current browser. The problem is everything else — older desktop software, some upload forms, print shops and a surprising number of government portals still reject it.',
      'This tool decodes WebP natively in your browser and re-encodes it as JPG, ready for those systems.',
    ],
    sections: [
      {
        h2: 'Limitations',
        list: [
          'Animated WebP files convert to a single still frame (the first one).',
          'Transparency is flattened onto white.',
          'Because both WebP and JPG are lossy, converting back and forth reduces quality each time.',
        ],
      },
      {
        h2: 'Should you convert at all?',
        body: [
          'If the destination accepts WebP, keep it — it is the better format for the web. Convert only when a specific system requires JPG, and keep your original WebP as the master copy.',
        ],
      },
    ],
    faqs: [
      { q: 'Will I lose quality?', a: 'Some, because JPG is also lossy. At 90–95% quality the difference is hard to see; the file will usually be larger than the WebP.' },
      { q: 'Can I convert animated WebP?', a: 'Only the first frame is converted. For animation, keep the WebP or use a video format.' },
      { q: 'Is there a batch limit?', a: 'No server limit. Convert as many as your device can handle comfortably.' },
    ],
    related: ['png-to-jpg', 'jpg-to-png', 'heic-to-jpg'],
  },

  'passport-photo-resizer': {
    steps: [
      'Upload a clear, front-facing photo with even lighting and a plain background.',
      'Choose the photo size required by the authority you are applying to.',
      'Use the zoom and vertical position sliders so the head fills the frame correctly.',
      'Create the photo, then download the single image or the printable 4 × 6 inch sheet.',
    ],
    intro: [
      'Passport, visa and ID photos have strict requirements: exact millimetres, a defined head size and a plain background. Photo shops charge for this; the arithmetic is simple enough to do yourself in two minutes.',
      'This tool crops your photo to the chosen dimensions at 300 DPI, then optionally lays out multiple copies on a 4 × 6 inch sheet you can print at any photo kiosk.',
    ],
    sections: [
      {
        h2: 'Sizes included',
        list: [
          'US passport — 2 × 2 in (51 × 51 mm), 600 × 600 px',
          'UK passport and Schengen visa — 35 × 45 mm, 413 × 531 px',
          'Pakistan NICOP / passport — 35 × 45 mm, 413 × 531 px',
          'India passport — 51 × 51 mm, 600 × 600 px',
          'Canada passport — 50 × 70 mm, 591 × 827 px',
        ],
      },
      {
        h2: 'Getting the photo right',
        body: [
          'Stand about half a metre from a plain wall so your shadow falls away from it. Face a window for soft, even light. Keep a neutral expression, look straight at the camera and make sure your whole head and the top of your shoulders are in frame.',
          'Most authorities reject photos with shadows, red eye, tilted heads, glasses glare or a patterned background. Cropping cannot fix those — retake the photo instead.',
        ],
      },
      {
        h2: 'Limitations',
        body: ['Requirements differ between countries, change over time and sometimes depend on the office processing your file. Always verify against the official guidance of the authority you are applying to before printing. This tool crops and resizes; it cannot remove an existing background or retouch the face.'],
      },
    ],
    faqs: [
      { q: 'What DPI should a passport photo be?', a: '300 DPI is the standard for printing. At 300 DPI, 35 × 45 mm is 413 × 531 pixels, which is what this tool produces.' },
      { q: 'Can I print at home?', a: 'Yes, if your printer handles photo paper. Set the printer to “actual size” — scaling to fit the page changes the millimetres and invalidates the photo.' },
      { q: 'Will the background be removed automatically?', a: 'No. Start with a photo taken against a plain, light background. Automatic background removal changes fine details around hair and is often rejected.' },
      { q: 'Is my photo uploaded?', a: 'No. Cropping and sheet layout happen on your device.' },
    ],
    related: ['image-resizer', 'image-compressor', 'jpg-to-pdf'],
  },
}
