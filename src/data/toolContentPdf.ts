import type { ToolContent } from './toolContent'

export const PDF_CONTENT: Record<string, ToolContent> = {
  'pdf-compressor': {
    steps: [
      'Add one or more PDF files. Nothing is uploaded; the file is read into browser memory.',
      'Choose a compression level. Use Lossless if the document must keep selectable, searchable text.',
      'Press compress and watch the per-page progress on scanned documents.',
      'Compare the real before and after sizes, then download each file or all of them as a ZIP.',
    ],
    intro: [
      'PDF file size is almost always driven by images embedded inside the document. A 20-page scan at 300 DPI can be 80 MB; the same pages re-encoded at 150 DPI are usually under 10 MB and perfectly readable.',
      'This compressor offers two genuinely different methods. Lossless mode rewrites the PDF’s internal structure into compressed object streams and keeps text as text. Image mode renders every page at your chosen resolution and re-embeds it as a JPEG, which follows a predictable size/quality trade-off.',
    ],
    sections: [
      {
        h2: 'Choosing the right mode',
        list: [
          'Lossless — text stays selectable, fonts and vectors are untouched. Savings are small (often 0–5%).',
          'Light (200 DPI) — best for documents you may still want to print.',
          'Balanced (150 DPI) — sharp on screen, acceptable in print. The usual choice.',
          'Strong (110 DPI) and Smallest (72 DPI) — for email attachments and reading on a phone.',
        ],
      },
      {
        h2: 'What happens to text in image mode',
        body: [
          'Each page becomes a picture, so the result looks identical but text can no longer be selected, copied or searched, and screen readers cannot interpret it. If the PDF is a form or must remain accessible, use Lossless or another approach — for example exporting a lower-resolution scan in the first place.',
        ],
      },
      {
        h2: 'When compression will not help',
        body: [
          'A text-only PDF produced by Word or LaTeX is already efficient. Re-saving may even increase the size slightly. We report the true result and warn you rather than claiming a saving that does not exist. If the file is already optimised, keep the original.',
        ],
      },
    ],
    faqs: [
      { q: 'Will my PDF look the same after compression?', a: 'In image mode, layout, colours and stamps are preserved exactly, but fine text becomes part of the raster image, so it softens slightly at 72–110 DPI. In lossless mode the visual result is identical.' },
      { q: 'Can you compress a password-protected PDF?', a: 'No. Remove the password in a PDF reader, save an unlocked copy, then compress that.' },
      { q: 'Is there a size limit?', a: 'No server-side limit, but very large files (200 MB+) depend on your device memory. If a file fails, try again in a desktop browser with fewer tabs open.' },
      { q: 'Do you keep a copy of my document?', a: 'No. The file is read into the page’s memory, processed and returned to you. Nothing is transmitted or stored.' },
    ],
    related: ['merge-pdf', 'split-pdf', 'pdf-to-jpg'],
  },

  'jpg-to-pdf': {
    steps: [
      'Add the images you want in the PDF. Each image becomes one page.',
      'Drag the arrow buttons to set the page order, and remove anything you do not need.',
      'Choose A4, Letter or fit-to-image, plus orientation and margin.',
      'Create the PDF, check the preview page count and download it.',
    ],
    intro: [
      'Applications, expense claims and university portals usually want one tidy PDF, not twelve photos. This tool combines JPG, PNG, WebP and AVIF images into a single document with page sizes and margins you control.',
      'Every image is normalised to JPEG internally, at up to 2400 pixels on the long edge, so the resulting PDF opens correctly in every reader and does not balloon in size.',
    ],
    sections: [
      {
        h2: 'Choosing page size and margins',
        list: [
          'A4 — the standard in Pakistan, the UK, India and most of Europe (210 × 297 mm)',
          'Letter — standard in the US and Canada (8.5 × 11 in)',
          'Fit to image — the page takes the photo’s proportions, ideal for screen-only documents',
          'Margins — 10 mm keeps content clear of printer edges; 0 mm looks clean on screen but risks clipping when printed',
        ],
      },
      {
        h2: 'Limitations',
        body: [
          'Images are placed one per page and scaled to fit; there is no text layer, so the PDF will not be searchable. Scanned pages keep their photographed perspective — crop and straighten before converting for the best result.',
        ],
      },
    ],
    faqs: [
      { q: 'Does the image quality change?', a: 'Images are re-encoded at 92% JPEG quality with a maximum of 2400 px on the long edge. That is visually lossless for documents and keeps the PDF a sensible size.' },
      { q: 'Can I mix portrait and landscape?', a: 'The page orientation applies to the whole document. For mixed orientation you can create two PDFs and merge them afterwards with the merge tool.' },
      { q: 'Are my photos uploaded?', a: 'No. The PDF is assembled in your browser using pdf-lib.' },
      { q: 'Can I add a text page?', a: 'Not in this tool. Add a cover page in a word processor, export it as PDF, then merge it with your image PDF.' },
    ],
    related: ['merge-pdf', 'pdf-compressor', 'passport-photo-resizer'],
  },

  'merge-pdf': {
    steps: [
      'Add two or more PDF files.',
      'Check the page count shown for each file, and reorder them with the arrow buttons.',
      'Press merge — pages are copied in the order shown.',
      'Download the combined PDF and confirm the total page count.',
    ],
    intro: [
      'Merging PDFs is a mechanical operation: copy every page from each document into a new file, in order. There is no reason to upload confidential paperwork to do it.',
      'This tool reads each file, reports its page count before you merge (so you notice a missing or empty document), then copies pages with pdf-lib entirely inside the browser.',
    ],
    sections: [
      {
        h2: 'What is preserved',
        list: [
          'Page content, images, fonts and vector graphics — exactly as stored',
          'Each page’s original dimensions, so mixed A4/Letter documents remain valid',
          'Annotations that are part of the page content',
        ],
      },
      {
        h2: 'What is not carried over',
        body: [
          'Document-level bookmarks, internal named destinations, JavaScript and form-field logic are not merged. AcroForm fields with identical internal names can collide, so flattened forms merge more predictably than fillable ones.',
        ],
      },
    ],
    faqs: [
      { q: 'Is there a limit on the number of files?', a: 'No hard limit. Files are combined on your device, so the practical limit is available memory.' },
      { q: 'Can I merge password-protected PDFs?', a: 'Not directly. Open each file in a PDF reader, enter the password and save an unlocked copy first.' },
      { q: 'Does merging reduce quality?', a: 'No. Pages are copied as data, not re-rendered, so quality is identical to the originals.' },
      { q: 'Can I merge images and PDFs together?', a: 'Convert the images to a PDF with the JPG to PDF tool, then merge that with your other documents.' },
    ],
    related: ['split-pdf', 'pdf-compressor', 'jpg-to-pdf'],
  },

  'pdf-to-jpg': {
    steps: [
      'Select a PDF file.',
      'Choose a resolution — 150 DPI for screens, 300 DPI for printing.',
      'Convert; each page is rendered to a JPG preview as it completes.',
      'Download pages individually or grab the whole set as a ZIP archive.',
    ],
    intro: [
      'Sometimes you need a picture of a page rather than the page itself: a thumbnail for a listing, a slide for a presentation, or an image to drop into a chat.',
      'This tool uses PDF.js — the same renderer that powers Firefox’s built-in PDF viewer — to draw each page onto a canvas, then exports JPGs at the resolution you choose.',
    ],
    sections: [
      {
        h2: 'Choosing a resolution',
        list: [
          '96 DPI — small files for previews and thumbnails',
          '150 DPI — a good balance for screen reading and slides',
          '300 DPI — print quality, roughly 2480 × 3508 px for A4; expect large JPGs',
        ],
      },
      {
        h2: 'Limitations',
        body: [
          'Text becomes part of the image, so it is no longer selectable. Scanned PDFs render exactly as scanned, including skew and shadows. Very long documents (200+ pages) take time and memory; convert in the browser on a desktop if possible.',
        ],
      },
    ],
    faqs: [
      { q: 'What resolution should I use for printing?', a: '300 DPI gives a print-quality A4 page. For on-screen use 150 DPI is plenty and produces much smaller files.' },
      { q: 'Can I convert only some pages?', a: 'This tool converts the whole document. Split the PDF first, then convert the part you need.' },
      { q: 'Are my documents uploaded?', a: 'No. PDF.js runs in your browser; the file never leaves your device.' },
    ],
    related: ['split-pdf', 'pdf-compressor', 'jpg-to-pdf'],
  },

  'split-pdf': {
    steps: [
      'Select the PDF you want to split.',
      'Choose “Extract a page range” for a single custom PDF, or “One PDF per page” for a ZIP of single pages.',
      'Enter pages using formats like 1-3 or 2,5,7.',
      'Download the extracted PDF or the ZIP archive.',
    ],
    intro: [
      'Splitting is the opposite of merging: pull out the pages you need, or break a long document into single-page files for upload systems that accept one page at a time.',
      'Page numbers refer to the PDF’s physical pages, counted from 1, not to any printed page numbers in the footer — those often differ.',
    ],
    sections: [
      {
        h2: 'Range syntax',
        list: [
          '1-3 — pages one to three',
          '2,5,7 — three individual pages',
          '1-2,6,10-12 — a mixture of ranges and single pages',
        ],
      },
      {
        h2: 'Limitations',
        body: ['Extraction copies pages into a new document; bookmarks, form fields and document-level metadata are not carried across. Encrypted PDFs must be unlocked first.'],
      },
    ],
    faqs: [
      { q: 'Does splitting change page quality?', a: 'No. Pages are copied as structured data and keep their original content.' },
      { q: 'Why is my page number different from the printed number?', a: 'Printed numbers are typeset text and can start anywhere. This tool counts the actual pages in the file.' },
      { q: 'Can I extract pages from a scanned PDF?', a: 'Yes — scanning only affects the page content, not the page structure.' },
    ],
    related: ['merge-pdf', 'rotate-pdf', 'pdf-to-jpg'],
  },

  'rotate-pdf': {
    steps: [
      'Select a PDF whose pages are sideways or upside down.',
      'Choose 90°, 180° or 270°, and decide whether to rotate all pages or only selected ones.',
      'Press rotate — the tool writes a new rotation value onto the chosen pages.',
      'Download the corrected PDF; your original file stays untouched.',
    ],
    intro: [
      'A PDF page can carry a rotation flag, which is why a scan sometimes opens sideways in one viewer and correctly in another. Rotating here changes that flag, so the correction travels with the file.',
      'This is a non-destructive edit: the page content is not re-rendered, so nothing loses quality and the file size barely changes.',
    ],
    sections: [
      {
        h2: 'Typical uses',
        list: [
          'Scanned forms where page 2 was fed upside down',
          'Photos of documents saved in landscape orientation',
          'Merged packs where one contributor rotated their pages the wrong way',
        ],
      },
      {
        h2: 'Limitations',
        body: ['Rotation is applied relative to each page’s existing rotation, so rotating twice returns the page to its original orientation. Text stays selectable. Password-protected PDFs must be unlocked first.'],
      },
    ],
    faqs: [
      { q: 'Why did my PDF open sideways in the first place?', a: 'Scanners record the physical orientation of the paper. If the page was fed in landscape, the scan is stored that way.' },
      { q: 'Does rotation reduce quality?', a: 'No. Only the page’s rotation attribute changes; the content is untouched.' },
      { q: 'Can I rotate just one page?', a: 'Yes — choose “Selected pages” and enter the page numbers.' },
    ],
    related: ['split-pdf', 'merge-pdf', 'pdf-compressor'],
  },
}
