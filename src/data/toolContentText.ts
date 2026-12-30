import type { ToolContent } from './toolContent'

export const TEXT_CONTENT: Record<string, ToolContent> = {
  'word-counter': {
    steps: [
      'Paste or type your text into the box.',
      'Watch words, characters, sentences and paragraphs update as you type.',
      'Check the reading and speaking time for speeches, videos or presentations.',
      'Use “Copy text” to take the text elsewhere, or “Clear” to start again.',
    ],
    intro: [
      'A word counter is the most basic writing tool there is, and most of them are covered in advertising. This one is a single text box with counts that update instantly and no uploads.',
      'Word count follows the standard convention: a run of non-whitespace characters. Hyphenated words such as “state-of-the-art” count as one, as do words joined by apostrophes.',
    ],
    sections: [
      {
        h2: 'What is measured',
        list: [
          'Words — sequences separated by spaces, tabs or line breaks',
          'Characters — every character including spaces and punctuation',
          'Sentences — split on periods, question marks and exclamation marks',
          'Reading time — at 220 words per minute, a typical adult reading pace',
          'Speaking time — at 130 words per minute, a comfortable presentation pace',
        ],
      },
      {
        h2: 'Where word counts matter',
        body: [
          'University essays often specify 1,500 words ±10%. Admissions essays have hard limits. LinkedIn and blog SEO favour long-form posts. Presentation scripts should fit a time slot, and speaking time here is deliberately conservative — nervous speakers slow down.',
        ],
      },
      {
        h2: 'Limitations',
        body: ['Counts are language-agnostic and whitespace-based, so scripts without spaces (Chinese, Japanese, Thai) will show one “word” per run of characters. Text is never stored, so refreshing the page clears it.'],
      },
    ],
    faqs: [
      { q: 'Is my text saved or sent anywhere?', a: 'No. Counting happens in JavaScript on your device. The text is not stored in a database, not logged and not included in analytics.' },
      { q: 'Does this count words the way Microsoft Word does?', a: 'Almost always identically. Word treats hyphenated compounds as one word, as does this tool. Some editors count differently around em dashes.' },
      { q: 'Can I count words in a PDF or Word file?', a: 'Copy the text and paste it here. For PDFs with scanned images you would need OCR first.' },
    ],
    related: ['character-counter', 'case-converter', 'json-formatter'],
  },

  'character-counter': {
    steps: [
      'Paste your text into the box.',
      'Check the total characters, characters without spaces and word count.',
      'Compare against the platform limits listed underneath — each bar turns amber then red as you approach the limit.',
      'Trim the text until every relevant limit is green before posting or submitting.',
    ],
    intro: [
      'Character limits are unforgiving: X truncates or rejects, meta descriptions get cut off in search results, SMS splits into multiple billable messages, and ad platforms refuse copy that is one character too long.',
      'This counter shows the raw character count alongside the limits that actually matter, so you can see how much room is left rather than doing division in your head.',
    ],
    sections: [
      {
        h2: 'A note on the limits shown',
        body: [
          'The limits are the commonly published guidance for each platform as of December 2026. Platforms change them without much notice, and some count characters differently — X, for example, counts most links as 23 characters regardless of their actual length.',
          'Treat the bars as a practical guide, not a guarantee. For anything published on a platform that enforces a hard limit, the platform itself is the final authority.',
        ],
      },
      {
        h2: 'Characters versus bytes',
        body: [
          'Emoji and non-Latin scripts can occupy more than one byte, and some platforms count them as multiple characters. If a form rejects text that appears within the limit, count again with those removed.',
        ],
      },
    ],
    faqs: [
      { q: 'Do spaces count as characters?', a: 'On almost every platform, yes — which is why this tool shows both totals. Use the “without spaces” figure when a form specifies it explicitly.' },
      { q: 'What is a good meta description length?', a: 'Around 150–160 characters. Google may rewrite it, but staying near that range reduces truncation.' },
      { q: 'Is my text private?', a: 'Yes. Everything is counted locally in your browser.' },
    ],
    related: ['word-counter', 'case-converter', 'qr-code-generator'],
  },

  'json-formatter': {
    steps: [
      'Paste JSON into the left-hand editor, or load the sample to see the format.',
      'Choose an indent width, then press Format to beautify or Minify to strip whitespace.',
      'Press Validate to check syntax without changing the text.',
      'Copy the formatted result from the right-hand panel.',
    ],
    intro: [
      'Minified API responses are unreadable by design. This formatter parses your JSON, re-serialises it with your chosen indentation, and reports syntax errors with an approximate line and column.',
      'It validates with the browser’s own JSON parser, which is strict about trailing commas, single quotes and unquoted keys — the same rules the JSON specification applies.',
    ],
    sections: [
      {
        h2: 'About error locations',
        body: [
          'When parsing fails, the browser reports a character position. That is converted into a line and column, but parsers sometimes report the position just after the real problem. If the flagged spot looks fine, check the character or line immediately before it.',
        ],
      },
      {
        h2: 'Limitations',
        list: [
          'Only strict JSON is accepted. JSON5, comments and trailing commas are rejected by design.',
          'Numbers beyond the safe integer range lose precision when parsed and re-serialised.',
          'Duplicate keys are silently collapsed to the last value.',
          'Very large documents (tens of megabytes) may be slow to render in the result pane.',
        ],
      },
      {
        h2: 'A privacy note that matters',
        body: [
          'People paste configuration files, API responses and tokens into JSON formatters. Here the parsing happens in your browser, so nothing is transmitted. Even so, avoid pasting live production secrets into any web page — including this one — because they end up in your clipboard history.',
        ],
      },
    ],
    faqs: [
      { q: 'Does it send my JSON to a server?', a: 'No. Parsing, formatting and minifying use the browser’s built-in JSON engine.' },
      { q: 'Why does my JSON fail to validate?', a: 'The most common causes are a trailing comma, single quotes instead of double quotes, an unquoted key, or a comment. The error message names the problem.' },
      { q: 'Can I format JSON with 4-space indentation?', a: 'Yes — choose 1, 2 or 4 spaces from the indent selector.' },
    ],
    related: ['case-converter', 'word-counter', 'qr-code-generator'],
  },

  'case-converter': {
    steps: [
      'Paste your text into the box.',
      'Every conversion updates immediately in the cards below.',
      'Press Copy on the version you need — sentence, title, camelCase, snake_case and so on.',
      'Use “url-slug” style output (kebab-case) for page addresses and file names.',
    ],
    intro: [
      'You paste a paragraph written in capitals and need it in sentence case. Or you have a product name and need a URL slug, a database column and a JavaScript variable from it. This converter produces all the common cases at once so you can copy the one you need.',
      'Each conversion is pure text transformation in the browser — no uploads and no waiting.',
    ],
    sections: [
      {
        h2: 'The cases explained',
        list: [
          'Sentence case — first letter of each sentence capitalised, everything else lower',
          'Title case — main words capitalised; short joining words such as “of” and “and” stay lowercase',
          'camelCase / PascalCase — no spaces, each word after the first capitalised',
          'snake_case / kebab-case — words joined by underscores or hyphens; kebab-case is what URL slugs use',
        ],
      },
      {
        h2: 'Limitations',
        body: [
          'Conversion is mechanical and English-oriented. Proper nouns are lowercased unless the tool can tell they are names, which it cannot. Acronyms such as “PDF” become “Pdf” in title case. Always proofread names, brands and initialisms.',
        ],
      },
    ],
    faqs: [
      { q: 'What is kebab-case used for?', a: 'URL slugs and CSS class names. “My New Post” becomes “my-new-post”, which is the conventional form for a page address.' },
      { q: 'Does it handle accented or non-Latin text?', a: 'Case conversion works for any script your browser supports. Slug generation strips characters outside a–z and 0–9, so non-Latin text may disappear — transliterate first if you need a slug.' },
      { q: 'Is my text stored?', a: 'No. Nothing leaves the page and nothing is saved.' },
    ],
    related: ['word-counter', 'character-counter', 'json-formatter'],
  },

  'qr-code-generator': {
    steps: [
      'Pick a type: website link, plain text, Wi-Fi network or email.',
      'Fill in the fields — for Wi-Fi, the network name and password are encoded directly.',
      'Adjust colours and image size. Keep strong contrast between the modules and the background.',
      'Download the PNG and test-scan it with your phone before printing or publishing it.',
    ],
    intro: [
      'A QR code is just a compact way of writing text as a grid of squares. Static QR codes — the kind this tool produces — contain the data itself, so they never expire and never route through a third party that might start charging or shut down.',
      'Wi-Fi codes are especially useful: guests scan once and join without typing a long password. The credentials are encoded in the image, so only share it with people you would give the password to.',
    ],
    sections: [
      {
        h2: 'Making codes that scan reliably',
        list: [
          'Keep dark modules on a light background. Inverted codes fail on many scanners.',
          'Leave the quiet zone (the blank margin) intact — the generator includes it.',
          'For print, use 1024 px or larger and keep the printed code at least 2 cm wide.',
          'Test with two different phones and, ideally, with the native camera app.',
          'Shorter content scans faster and from further away.',
        ],
      },
      {
        h2: 'Limitations',
        body: [
          'Static codes cannot be edited after you print them — changing the destination means generating a new code. Very long content (over about 1,000 characters) produces dense codes that are hard to scan at small sizes. Logos in the centre reduce reliability and are not supported here.',
        ],
      },
    ],
    faqs: [
      { q: 'Do these QR codes expire?', a: 'No. The data is encoded in the image itself, with no redirect service in between.' },
      { q: 'Can I use them commercially?', a: 'Yes. The codes you generate are yours to use, print and distribute.' },
      { q: 'Are the Wi-Fi passwords sent anywhere?', a: 'No. Encoding happens in your browser. Be aware, though, that anyone who scans the code can read the password.' },
      { q: 'Why does my code not scan?', a: 'Usually low contrast, a code that is too small, or a damaged quiet zone. Regenerate at 1024 px with dark modules on white and retry.' },
    ],
    related: ['case-converter', 'word-counter', 'image-resizer'],
  },
}
