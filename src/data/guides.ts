export type GuideSection = { h2: string; body: string[]; list?: string[]; note?: string }
export type Guide = {
  slug: string
  title: string
  description: string
  excerpt: string
  updated: string
  readMinutes: number
  toolSlug?: string
  intro: string[]
  sections: GuideSection[]
}

export const GUIDES: Guide[] = [
  {
    slug: 'how-to-convert-heic-to-jpg',
    title: 'How to Convert HEIC Photos to JPG (iPhone to Any Device)',
    description:
      'Why iPhones save photos as HEIC, where HEIC files break, and how to convert them to JPG on iPhone, Windows, Mac or Android without uploading them.',
    excerpt: 'Why your iPhone photos refuse to open on Windows, and the fastest fixes for every device.',
    updated: '2026-12-01',
    readMinutes: 6,
    toolSlug: 'heic-to-jpg',
    intro: [
      'Since iOS 11, iPhones have saved photos in HEIC (High Efficiency Image Container) by default. The format roughly halves file size compared with JPG at similar quality, which is excellent for your camera roll and terrible for everything else.',
      'The trouble starts the moment a HEIC file leaves the phone: Windows photo viewers, older Android phones, many web upload forms and plenty of printers simply do not recognise it. If someone has ever sent you a photo that appeared as a grey file with no preview, HEIC is the likely culprit.',
    ],
    sections: [
      {
        h2: 'Step 1: Check what format you actually have',
        body: [
          'On Windows, right-click the file and choose Properties. On macOS press Command-I. If the extension is .heic or .heif, you have a HEIC file. Some upload tools quietly convert on export, so it is worth checking before you start converting duplicates.',
        ],
      },
      {
        h2: 'Step 2: Convert without uploading',
        body: [
          'Photo converters are a popular category of website, and most of them upload your image to a server, convert it, then send it back. That is a strange thing to do with personal photos — and on slow connections it is also the slowest option.',
          'Our HEIC to JPG converter decodes the file inside your browser using a WebAssembly build of the libheif decoder. The image never travels over the network. You can confirm this yourself: open your browser developer tools, switch to the Network tab, and convert a photo. You will see no request carrying your file.',
        ],
        note: 'Convert several photos at once, adjust the JPG quality if you need smaller files, and download everything as a single ZIP.',
      },
      {
        h2: 'Step 3: Pick the right quality',
        body: [
          'Higher quality means larger files. For photos you plan to print, 90–95% is close to visually lossless. For web uploads, 80–85% usually cuts size by half with no perceptible difference at normal viewing sizes. Below 70% you may start noticing blocky artefacts in skies and skin tones.',
        ],
      },
      {
        h2: 'Alternative: stop creating HEIC files at all',
        body: [
          'If you mostly share photos with non-Apple devices, you can change the default. On iPhone go to Settings → Camera → Formats and choose "Most Compatible". New photos will be captured as JPG.',
          'You can also convert on the way out rather than on the way in: Settings → Photos → "Transfer to Mac or PC" → "Automatic" converts HEIC to JPG when you import over USB.',
        ],
      },
      {
        h2: 'What about Live Photos and bursts?',
        body: [
          'A HEIC file can contain more than one image — a Live Photo, for example, carries a still plus a short video. When you convert it, only the primary still image becomes the JPG. The motion clip is not included, because JPG has no way to store it.',
        ],
      },
      {
        h2: 'Common problems and fixes',
        body: ['If a conversion fails, it is almost always one of these four causes:'],
        list: [
          'The file is truncated — copying from a phone mid-transfer can leave a partial file. Re-copy and try again.',
          'The file is not really HEIC. Some cameras and apps use the .heic extension for other data; a strict decoder will reject it.',
          'The image is extremely large (100 MP or more). Try one photo at a time so the browser has enough memory.',
          'Your browser is old. Use a current version of Chrome, Edge, Firefox or Safari for WebAssembly support.',
        ],
      },
    ],
  },
  {
    slug: 'resize-image-to-50kb',
    title: 'How to Resize an Image to 50 KB (Without Ruining It)',
    description:
      'A practical method for hitting upload limits like 20 KB, 50 KB or 100 KB, including why pixel dimensions and quality both matter and what to do when a target is unreachable.',
    excerpt: 'Upload forms ask for 50 KB. Here is how to get there without turning your photo into mush.',
    updated: '2026-12-01',
    readMinutes: 7,
    toolSlug: 'image-resizer',
    intro: [
      'Government portals, job applications, exam registration systems and visa forms are famous for strict file-size limits: "photograph must not exceed 50 KB", "signature under 20 KB", "document between 100 KB and 200 KB". The requirement is usually easy to meet, but the way most people meet it — dragging the quality slider to 10% — produces an image that is technically valid and practically unusable.',
      'This guide explains what actually controls file size, and how to reach a target while keeping the photo legible.',
    ],
    sections: [
      {
        h2: 'Three things control image file size',
        body: ['Understanding these gives you control instead of guesswork.'],
        list: [
          'Pixel dimensions: width × height. Halving both dimensions cuts the pixel count by 75%, and file size roughly follows.',
          'Compression quality: the JPG encoder discards detail. Quality 85% is usually half the size of 95% with almost no visible difference.',
          'Content complexity: a photo of a plain wall compresses far better than confetti. Text and sharp edges are expensive to encode.',
        ],
      },
      {
        h2: 'A reliable workflow for a 50 KB target',
        body: [
          'Start by checking whether the form also specifies dimensions. A passport photo at 600×600 pixels will sit comfortably under 50 KB at high quality; a 4000×3000 phone photo cannot reach 50 KB without visible damage.',
          'Then work in this order: resize the pixel dimensions to what the form needs, set quality to about 85%, and only reduce quality further if you are still over the limit. Our image resizer does this automatically — it searches for the highest quality that fits your target size.',
        ],
      },
      {
        h2: 'Why "exact size" is not always possible',
        body: [
          'JPG compression is not linear. Dropping quality from 90 to 85 might save 30%, then 85 to 80 might save only 8%. Near the low end of the scale, sizes stop changing much and quality collapses.',
          'If a target cannot be reached while keeping the image readable, the honest answer is that the target is unrealistic for that image. We return the closest practical result and tell you the achieved size rather than pretending it hit the number.',
        ],
        note: 'Calculators and upload portals usually accept a file up to the limit, not exactly at it. 48 KB is fine for a 50 KB limit.',
      },
      {
        h2: 'PNG, WebP or JPG?',
        body: [
          'For photographs, JPG wins on size every time. PNG is lossless and is the right choice for logos, screenshots and anything with transparency — but converting a photo to PNG can make it ten times larger.',
          'WebP typically beats JPG by 25–35% at similar quality and is supported by every current browser, though some older upload systems still reject it. If a form says JPG, give it JPG.',
        ],
      },
      {
        h2: 'Keep a copy of the original',
        body: [
          'Resizing is destructive: once detail is discarded, you cannot get it back. Always keep the original file and work on a copy. If you need the photo again at a larger size later, you will be glad you did.',
        ],
      },
    ],
  },
  {
    slug: 'compress-pdf-without-losing-quality',
    title: 'How to Compress a PDF Without Losing Readability',
    description:
      'Where PDF file size actually comes from, which PDFs can be shrunk and which cannot, and how to compress scanned documents while keeping text crisp.',
    excerpt: 'Most large PDFs are large because of images. Finding and fixing those images is the whole trick.',
    updated: '2026-12-01',
    readMinutes: 8,
    toolSlug: 'pdf-compressor',
    intro: [
      'A PDF is a container, not a format. Inside one file you might find text, vector drawings, embedded fonts and photographs, all stored more or less independently. That is why two 20-page PDFs can differ in size by a factor of fifty.',
      'It is also why some PDFs compress beautifully and others refuse to shrink at all.',
    ],
    sections: [
      {
        h2: 'What makes a PDF big',
        body: ['In practice, three things dominate file size:'],
        list: [
          'Scanned page images — a 300 DPI A4 scan is roughly 2500×3500 pixels per page. Twenty pages of that is easily 100 MB.',
          'High-resolution photos pasted into a document, often at 4000 pixels wide when the page only needs 1200.',
          'Embedded fonts. A full font family can add a megabyte, though subsetting usually keeps this small.',
        ],
      },
      {
        h2: 'What compression can and cannot do',
        body: [
          'Our compressor re-encodes raster images embedded in the PDF at a lower resolution and quality, then rebuilds the document. On a scanned document this typically cuts size by 50–80%. On a text-only PDF generated by Word or LaTeX there is nothing to re-encode, so the saving might be a few percent — or nothing.',
          'That is not a limitation of our tool; it is the nature of the format. Any service promising "90% smaller" for every PDF is either re-rasterising your text (turning crisp glyphs into pictures) or overstating the result.',
        ],
        note: 'If a PDF is already well optimised, keeping the original is the better decision. We will tell you when compression is not worth it.',
      },
      {
        h2: 'Choosing a compression level',
        body: [
          'Light keeps images near their original resolution and is safe for printing. Balanced targets roughly 150 DPI, which is sharp on screen and acceptable in print. Strong targets 100 DPI and is meant for email attachments and online forms. Smallest targets 72 DPI — fine for reading on a phone, poor for printing.',
        ],
      },
      {
        h2: 'Compress before you send, not after',
        body: [
          'Many email systems cap attachments at 20–25 MB, and several government portals reject anything above 2 MB. Compressing proactively avoids failed uploads. If a portal also asks for a minimum size (some require "between 20 KB and 200 KB"), check the result with our tool\'s before/after readout before submitting.',
        ],
      },
      {
        h2: 'Protecting sensitive documents',
        body: [
          'Contracts, medical records and identity documents should never be uploaded to an unknown conversion server. Our compressor parses and rebuilds the PDF inside your browser — the file is read from your disk into memory, processed, and offered back to you as a download. Nothing is transmitted.',
        ],
      },
    ],
  },
  {
    slug: 'combine-images-into-one-pdf',
    title: 'How to Combine Images into One PDF (Receipts, IDs, Assignments)',
    description:
      'Turn a folder of phone photos into a tidy multi-page PDF: correct order, sensible page size, margins that do not waste paper, and a result that prints properly.',
    excerpt: 'Photos of documents make terrible PDFs unless you set page size, orientation and margins correctly.',
    updated: '2026-12-01',
    readMinutes: 6,
    toolSlug: 'jpg-to-pdf',
    intro: [
      'Combining images into a PDF is the standard way to submit scanned receipts, ID copies, signed forms and photographed assignments. It is also where most people accidentally produce a document that is unreadable, upside down, or forty pages long when it should be four.',
    ],
    sections: [
      {
        h2: 'Step 1: Prepare the images',
        body: [
          'Photograph documents straight on, in even light, with the whole page in frame. A useful trick: place the paper on a dark surface so the edges are obvious. Crop out the table around the page before converting — it saves ink and looks far more professional.',
          'If your photos are HEIC files from an iPhone, convert them to JPG first; the converter accepts JPG, PNG and WebP.',
        ],
      },
      {
        h2: 'Step 2: Order the pages before you convert',
        body: [
          'Page order in the PDF follows the order of the files in the tool. Drag to rearrange before converting. A scanned document submitted with page 3 before page 2 is a common and entirely avoidable rejection.',
        ],
      },
      {
        h2: 'Step 3: Choose page size and orientation',
        body: [
          'A4 (210×297 mm) is standard in Pakistan, the UK, India and most of the world. Letter (8.5×11 in) is standard in the US and Canada. If the recipient will print the file, match their paper size — otherwise the printer will scale and add white borders.',
          'Portrait suits most documents. Use landscape for wide photos, spreadsheets or certificates that are wider than they are tall.',
        ],
      },
      {
        h2: 'Step 4: Set margins',
        body: [
          'A small margin (around 10 mm) keeps content away from the edge where printers cannot reach. Zero margin looks clean on screen but risks clipping text when printed. For a full-bleed look, use landscape and a 5 mm margin.',
        ],
      },
      {
        h2: 'Step 5: Check the result',
        body: [
          'Open the downloaded PDF and scroll through every page. Confirm the order, the orientation and that no page is blank. It takes twenty seconds and prevents most resubmissions.',
        ],
      },
      {
        h2: 'Why this should not require an upload',
        body: [
          'Converting images to a PDF is arithmetic on your own machine. There is no technical reason to send your ID documents to a server, and doing so creates a copy you cannot delete. Our tool builds the PDF with JavaScript in your browser and hands you the file directly.',
        ],
      },
    ],
  },
  {
    slug: 'merge-pdf-files',
    title: 'How to Merge PDF Files (and Fix Common Problems)',
    description:
      'Combine multiple PDFs into one document, deal with different page sizes and orientations, and understand what happens to bookmarks, forms and passwords.',
    excerpt: 'Merging is simple. Merging well — with consistent page sizes and intact structure — is a little more involved.',
    updated: '2026-12-01',
    readMinutes: 5,
    toolSlug: 'merge-pdf',
    intro: [
      'Job applications, visa packs, tax submissions and university admissions all tend to demand "one PDF". If your documents arrived as five separate files, merging is the answer.',
    ],
    sections: [
      {
        h2: 'Merge in the right order',
        body: [
          'Upload the files, then drag them into the order the recipient expects. Certificates usually follow the main form; annexures come last. Our tool shows each file\'s page count so you can confirm nothing is missing before you merge.',
        ],
      },
      {
        h2: 'Mixed page sizes are normal',
        body: [
          'Merging an A4 report with a Letter-sized form and a scanned receipt produces a PDF with three different page sizes. That is valid PDF and perfectly readable on screen — each page keeps its own dimensions. It only becomes a problem when someone prints and binds the result.',
          'If uniformity matters, resize the pages individually first, then merge.',
        ],
      },
      {
        h2: 'What happens to bookmarks, links and forms',
        body: [
          'Page content is preserved exactly. Internal bookmark outlines and named destinations are not carried over, because their targets would be ambiguous in the combined document. AcroForm fields from different files can collide when their internal names match, so flattened forms (printed to PDF) merge more predictably than fillable ones.',
        ],
      },
      {
        h2: 'Password-protected PDFs',
        body: [
          'A PDF encrypted with a password cannot be read without it. If a file is locked, open it in a PDF reader with the password and re-save an unlocked copy before merging. Our tool will report an encrypted file clearly rather than silently skipping it.',
        ],
      },
      {
        h2: 'Check the page count after merging',
        body: [
          'The merged file should contain exactly the sum of the input page counts. If one document contributed zero pages, it was probably damaged or encrypted — reopen the original and try again.',
        ],
      },
    ],
  },
  {
    slug: 'resize-photo-for-online-application',
    title: 'How to Resize a Photo for an Online Application (Passport, Visa, Jobs)',
    description:
      'Standard photo sizes for passports, visas and job portals, plus how to crop and print a sheet of photos at a photo shop or at home.',
    excerpt: 'Which pixels, which millimetres, and how to avoid paying a shop for something you can do in two minutes.',
    updated: '2026-12-01',
    readMinutes: 6,
    toolSlug: 'passport-photo-resizer',
    intro: [
      'Application forms rarely accept a normal photograph. They want a specific size in millimetres or pixels, a plain background, the head occupying a defined portion of the frame, and often a maximum file size. Getting these details wrong is one of the most common reasons applications are returned.',
    ],
    sections: [
      {
        h2: 'Common photo sizes',
        body: ['These are the formats you will meet most often:'],
        list: [
          'US passport: 2 × 2 inches (51 × 51 mm), head 25–35 mm from chin to crown.',
          'UK passport: 35 × 45 mm, head 29–34 mm.',
          'Schengen visa: 35 × 45 mm, head 32–36 mm.',
          'Pakistan NICOP / passport: 35 × 45 mm, white background.',
          'India passport: 51 × 51 mm, white background.',
          'Canadian passport: 50 × 70 mm.',
        ],
        note: 'Always check the current requirement on the issuing authority\'s own website. Rules change, and a photo taken for one country is often rejected for another.',
      },
      {
        h2: 'The background matters as much as the size',
        body: [
          'Most authorities require a plain white or light grey background with no shadows. Stand about half a metre from a wall rather than against it, so your shadow falls behind and to the side rather than on the wall itself. Daylight from a window in front of you gives the most even, flattering result.',
        ],
      },
      {
        h2: 'Crop the head correctly',
        body: [
          'The usual rule is that the head (chin to top of head) occupies 70–80% of the photo height, with a small margin above and below. Too much shoulder and the face is too small; cropped foreheads are rejected outright. Our resizer overlays guides for the common rules so you can position the face before exporting.',
        ],
      },
      {
        h2: 'Printing a sheet',
        body: [
          'Photo shops charge for a sheet of eight or twelve copies. You can produce the same sheet at home: arrange multiple copies on a 4×6 inch canvas, print it at a photo kiosk for a fraction of the price, then cut along the guides.',
          'Use glossy photo paper if you can, and set the printer to "actual size" rather than "fit to page" — scaling changes the millimetre dimensions and invalidates the photo.',
        ],
      },
      {
        h2: 'Digital submission tips',
        body: [
          'Many portals specify both dimensions and a maximum file size. Export at the exact pixel dimensions first (35 × 45 mm at 300 DPI is 413 × 531 pixels), then compress to JPG at 85–90% quality. If the limit is tight, a slightly smaller pixel dimension at high quality beats a full-size image at low quality.',
        ],
      },
    ],
  },
  {
    slug: 'browser-based-conversion-privacy',
    title: 'Why Browser-Based File Conversion Is More Private',
    description:
      'What actually happens when you upload a file to a converter website, the risks that creates, and how to verify that a tool is processing files locally.',
    excerpt: 'Uploading an ID document to a random converter leaves a copy you cannot delete. There is a better way.',
    updated: '2026-12-01',
    readMinutes: 5,
    intro: [
      'Search for "convert HEIC to JPG" and you will find dozens of sites. Nearly all of them work the same way: your file is uploaded to their server, processed there, and downloaded back to you. It feels instant because the file is small, but a copy of your document now exists on someone else\'s computer.',
      'Modern browsers can do almost all of this work themselves. That changes the privacy calculus completely.',
    ],
    sections: [
      {
        h2: 'The risk with server-side converters',
        body: ['When a file leaves your device, several things may happen that you did not agree to:'],
        list: [
          'The file is retained for some period — often described vaguely as "temporary" in a privacy policy nobody reads.',
          'The filename, size and timestamp land in access logs, which may be kept for months.',
          'The transfer itself may be unencrypted or use a shared endpoint, exposing the file on public Wi-Fi.',
          'Uploaded documents can end up in training data or backups when a service changes hands.',
        ],
      },
      {
        h2: 'What "in your browser" actually means',
        body: [
          'Your browser has a file API, a canvas for image manipulation, WebAssembly for heavy decoders, and JavaScript libraries that can read and write PDFs. A well-built converter uses these instead of a server. The file is read from disk into memory, processed, and offered back to you as a download.',
          'No network request carries your file. The only traffic a page like this needs is for the page itself, its fonts, and — if enabled — analytics and ads.',
        ],
      },
      {
        h2: 'How to verify a claim of local processing',
        body: [
          'Do not take a website\'s word for it. Check it in under a minute:',
        ],
        list: [
          'Open developer tools (F12 or Ctrl+Shift+I) and go to the Network tab.',
          'Clear the list, then add a file to the tool — but do not click convert yet. Watch for any request appearing the moment the file is selected.',
          'Convert the file. On a local tool, no request will carry the file: no POST with a large body, no multipart upload.',
          'Check the Console for errors, and switch Network to "Preserve log" to catch anything leaving on navigation.',
        ],
        note: 'A file that is processed locally still produces zero upload traffic even for a 50 MB PDF. If you see a large upload, the tool is not local.',
      },
      {
        h2: 'What still needs the network',
        body: [
          'Local processing does not make a site offline. Analytics and advertising requests, consent checks and font loading may still contact third parties. That is why our privacy policy lists exactly which services are active, and why the consent banner lets you decide before anything non-essential loads.',
        ],
      },
      {
        h2: 'A reasonable rule',
        body: [
          'For public photos, either approach is fine. For identity documents, medical records, contracts, salary slips and anything with a signature, use a tool that processes locally — and verify it, once, with the Network tab. It is the same habit as checking the padlock, and considerably more useful.',
        ],
      },
    ],
  },
]

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug)
