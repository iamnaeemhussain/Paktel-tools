import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { FormatKey } from '../data/formats'

type AnyComponent = ComponentType<Record<string, never>>
type Registry = Record<string, LazyExoticComponent<ComponentType>>

/** Build a lazy component that renders an exported component with fixed props. */
function withProps<P extends object>(loader: () => Promise<Record<string, unknown>>, exportName: string, props: P): LazyExoticComponent<ComponentType> {
  return lazy(async () => {
    const mod = await loader()
    const Cmp = mod[exportName] as ComponentType<P>
    return { default: () => <Cmp {...props} /> }
  })
}

const component = (loader: () => Promise<Record<string, unknown>>, exportName: string) =>
  lazy(async () => {
    const mod = await loader()
    return { default: mod[exportName] as AnyComponent }
  })

const registry: Registry = {
  /* ------------------------------------------------ existing, hand-written tools */
  'heic-to-jpg': component(() => import('./image/HeicToJpgTool'), 'HeicToJpgTool'),
  'image-resizer': component(() => import('./image/ImageResizerTool'), 'ImageResizerTool'),
  'image-compressor': component(() => import('./image/ImageCompressorTool'), 'ImageCompressorTool'),
  'passport-photo-resizer': component(() => import('./image/PassportPhotoTool'), 'PassportPhotoTool'),
  'pdf-compressor': component(() => import('./pdf/PdfCompressorTool'), 'PdfCompressorTool'),
  'jpg-to-pdf': component(() => import('./pdf/JpgToPdfTool'), 'JpgToPdfTool'),
  'merge-pdf': component(() => import('./pdf/MergePdfTool'), 'MergePdfTool'),
  'pdf-to-jpg': component(() => import('./pdf/PdfToJpgTool'), 'PdfToJpgTool'),
  'split-pdf': component(() => import('./pdf/SplitPdfTool'), 'SplitPdfTool'),
  'rotate-pdf': component(() => import('./pdf/RotatePdfTool'), 'RotatePdfTool'),
  'word-counter': component(() => import('./text/WordCounterTool'), 'WordCounterTool'),
  'character-counter': component(() => import('./text/CharacterCounterTool'), 'CharacterCounterTool'),
  'json-formatter': component(() => import('./text/JsonFormatterTool'), 'JsonFormatterTool'),
  'case-converter': component(() => import('./text/CaseConverterTool'), 'CaseConverterTool'),
  'qr-code-generator': component(() => import('./text/QrCodeGeneratorTool'), 'QrCodeGeneratorTool'),
  'age-calculator': component(() => import('./calc/AgeCalculatorTool'), 'AgeCalculatorTool'),
  'percentage-calculator': component(() => import('./calc/PercentageCalculatorTool'), 'PercentageCalculatorTool'),
  'date-duration-calculator': component(() => import('./calc/DateDurationCalculatorTool'), 'DateDurationCalculatorTool'),
  'salary-tax-calculator': component(() => import('./calc/SalaryTaxCalculatorTool'), 'SalaryTaxCalculatorTool'),
  'zakat-calculator': component(() => import('./calc/ZakatCalculatorTool'), 'ZakatCalculatorTool'),
  'electricity-bill-calculator': component(() => import('./calc/ElectricityBillCalculatorTool'), 'ElectricityBillCalculatorTool'),

  /* ------------------------------------------------ image: format conversion */
}

/* FormatConverterTool needs props, so replace those three entries with prop-bound wrappers. */
const imageConvertLoader = () => import('./image/ImageConvertTool')

const IMAGE_CONVERSIONS: Record<string, [FormatKey, FormatKey]> = {
  'heic-to-png': ['heic', 'png'],
  'png-to-webp': ['png', 'webp'],
  'jpg-to-webp': ['jpg', 'webp'],
  'webp-to-png': ['webp', 'png'],
  'avif-to-jpg': ['avif', 'jpg'],
  'avif-to-png': ['avif', 'png'],
  'bmp-to-jpg': ['bmp', 'jpg'],
  'bmp-to-png': ['bmp', 'png'],
  'gif-to-jpg': ['gif', 'jpg'],
  'gif-to-png': ['gif', 'png'],
  'svg-to-png': ['svg', 'png'],
  'svg-to-jpg': ['svg', 'jpg'],
}
for (const [slug, [from, to]] of Object.entries(IMAGE_CONVERSIONS)) {
  registry[slug] = withProps(imageConvertLoader, 'ImageConvertTool', { from, to, showBackground: from === 'png' || from === 'webp' || from === 'svg' || from === 'gif' })
}

/* ------------------------------------------------ image: resizing and social presets */
const targetSizes: Record<string, number> = {
  'resize-image-to-20kb': 20,
  'resize-image-to-50kb': 50,
  'resize-image-to-100kb': 100,
  'resize-image-to-200kb': 200,
  'resize-image-to-500kb': 500,
  'resize-image-to-1mb': 1024,
}
for (const [slug, kb] of Object.entries(targetSizes)) {
  registry[slug] = withProps(() => import('./image/SizeTools'), 'TargetSizeTool', { targetKb: kb })
}
const social: Record<string, string> = {
  'instagram-post-resizer': 'instagram-post',
  'youtube-thumbnail-maker': 'youtube-thumbnail',
  'facebook-cover-maker': 'facebook-cover',
  'whatsapp-dp-maker': 'instagram-post',
}
for (const [slug, preset] of Object.entries(social)) {
  registry[slug] = withProps(() => import('./image/SizeTools'), 'SocialSizeTool', { preset: preset as never })
}

/* ------------------------------------------------ image: transforms and effects */
registry['crop-image'] = component(() => import('./image/TransformTools'), 'CropTool')
registry['rotate-image'] = withProps(() => import('./image/TransformTools'), 'RotateFlipTool', { mode: 'rotate' })
registry['flip-image'] = withProps(() => import('./image/TransformTools'), 'RotateFlipTool', { mode: 'flip' })
registry['mirror-image'] = withProps(() => import('./image/TransformTools'), 'RotateFlipTool', { mode: 'flip' })
registry['rounded-corners'] = withProps(() => import('./image/TransformTools'), 'BorderTool', { rounded: true })
registry['add-border-to-image'] = component(() => import('./image/TransformTools'), 'BorderTool')
registry['split-image'] = component(() => import('./image/TransformTools'), 'SplitImageTool')
registry['square-image'] = component(() => import('./image/TransformTools'), 'CropTool')

const filters: Record<string, string> = {
  'blur-image': 'blur',
  'pixelate-image': 'pixelate',
  'grayscale-image': 'grayscale',
  'brighten-image': 'brightness',
  'image-filters': 'presets',
}
for (const [slug, mode] of Object.entries(filters)) {
  registry[slug] = withProps(() => import('./image/EffectTools'), 'ImageFilterTool', { mode: mode as never })
}
registry['add-watermark-to-image'] = component(() => import('./image/EffectTools'), 'WatermarkTool')
registry['add-text-to-image'] = component(() => import('./image/EffectTools'), 'WatermarkTool')
registry['meme-generator'] = component(() => import('./image/EffectTools'), 'MemeTool')
registry['circle-crop'] = component(() => import('./image/EffectTools'), 'CircleProfileTool')
registry['transparent-background'] = component(() => import('./image/EffectTools'), 'TransparentBgTool')

registry['image-metadata-viewer'] = withProps(() => import('./image/AnalysisTools'), 'ImageMetaTool', { mode: 'view' })
registry['remove-exif-data'] = withProps(() => import('./image/AnalysisTools'), 'ImageMetaTool', { mode: 'remove' })
registry['image-to-base64'] = component(() => import('./image/AnalysisTools'), 'ImageToBase64Tool')
registry['base64-to-image'] = component(() => import('./image/AnalysisTools'), 'Base64ToImageTool')
registry['image-color-picker'] = withProps(() => import('./image/AnalysisTools'), 'ColourTool', { mode: 'picker' })
registry['color-palette-from-image'] = withProps(() => import('./image/AnalysisTools'), 'ColourTool', { mode: 'palette' })
registry['compare-images'] = component(() => import('./image/AnalysisTools'), 'ImageCompareTool')

/* ------------------------------------------------ pdf */
const pdfPages: Record<string, string> = {
  'extract-pdf-pages': 'extract',
  'remove-pdf-pages': 'remove',
  'organize-pdf': 'organize',
  'crop-pdf': 'crop',
}
for (const [slug, mode] of Object.entries(pdfPages)) {
  registry[slug] = withProps(() => import('./pdf/PdfPageTool'), 'PdfPageTool', { mode: mode as never })
}
const pdfAnnotate: Record<string, string> = {
  'add-page-numbers-to-pdf': 'numbers',
  'watermark-pdf': 'watermark',
  'add-text-to-pdf': 'text',
  'sign-pdf': 'signature',
}
for (const [slug, mode] of Object.entries(pdfAnnotate)) {
  registry[slug] = withProps(() => import('./pdf/PdfAnnotateTool'), 'PdfAnnotateTool', { mode: mode as never })
}
registry['view-pdf-metadata'] = withProps(() => import('./pdf/PdfMetaTool'), 'PdfMetaTool', { mode: 'view' })
registry['edit-pdf-metadata'] = withProps(() => import('./pdf/PdfMetaTool'), 'PdfMetaTool', { mode: 'edit' })
registry['remove-pdf-metadata'] = withProps(() => import('./pdf/PdfMetaTool'), 'PdfMetaTool', { mode: 'edit' })
registry['pdf-page-counter'] = withProps(() => import('./pdf/PdfMetaTool'), 'PdfMetaTool', { mode: 'info' })
registry['pdf-to-text'] = withProps(() => import('./pdf/PdfTextTool'), 'PdfTextTool', { format: 'txt' })
registry['pdf-to-markdown'] = withProps(() => import('./pdf/PdfTextTool'), 'PdfTextTool', { format: 'md' })
registry['pdf-to-html'] = withProps(() => import('./pdf/PdfTextTool'), 'PdfTextTool', { format: 'html' })
registry['pdf-to-png'] = withProps(() => import('./pdf/PdfToImageTool'), 'PdfToImageTool', { format: 'png' })
registry['png-to-pdf'] = component(() => import('./pdf/ImageToPdfTool'), 'ImageToPdfTool')
registry['webp-to-pdf'] = component(() => import('./pdf/ImageToPdfTool'), 'ImageToPdfTool')
registry['heic-to-pdf'] = component(() => import('./pdf/ImageToPdfTool'), 'ImageToPdfTool')
registry['image-to-pdf'] = component(() => import('./pdf/ImageToPdfTool'), 'ImageToPdfTool')
for (const slug of ['compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'compress-pdf-to-500kb', 'compress-pdf-to-1mb']) {
  registry[slug] = component(() => import('./pdf/PdfCompressorTool'), 'PdfCompressorTool')
}

/* ------------------------------------------------ text */
const textOps = [
  'uppercase-converter', 'lowercase-converter', 'title-case-converter', 'sentence-case-converter',
  'camel-case-converter', 'snake-case-converter', 'kebab-case-converter', 'remove-line-breaks',
  'remove-extra-spaces', 'remove-duplicate-lines', 'sort-lines', 'reverse-text', 'word-frequency-counter',
  'find-and-replace', 'lorem-ipsum-generator', 'slug-generator', 'strip-html-tags', 'remove-punctuation',
  'extract-emails', 'extract-urls', 'extract-numbers', 'number-lines', 'remove-empty-lines',
]
const TEXT_MODES: Record<string, string> = {
  'uppercase-converter': 'uppercase',
  'lowercase-converter': 'lowercase',
  'title-case-converter': 'title-case',
  'sentence-case-converter': 'sentence-case',
  'camel-case-converter': 'camel-case',
  'snake-case-converter': 'snake-case',
  'kebab-case-converter': 'kebab-case',
  'remove-line-breaks': 'remove-line-breaks',
  'remove-extra-spaces': 'remove-extra-spaces',
  'remove-duplicate-lines': 'remove-duplicate-lines',
  'sort-lines': 'sort-lines',
  'reverse-text': 'reverse-text',
  'word-frequency-counter': 'word-frequency',
  'find-and-replace': 'find-replace',
  'lorem-ipsum-generator': 'lorem-ipsum',
  'slug-generator': 'slug',
  'strip-html-tags': 'strip-html',
  'remove-punctuation': 'remove-punctuation',
  'extract-emails': 'extract-emails',
  'extract-urls': 'extract-urls',
  'extract-numbers': 'extract-numbers',
  'number-lines': 'number-lines',
  'remove-empty-lines': 'remove-empty-lines',
}
for (const slug of textOps) {
  registry[slug] = withProps(() => import('./text/TextOps'), 'TextOpsTool', { mode: TEXT_MODES[slug] as never })
}
const codecs: Record<string, string> = {
  'base64-encoder': 'base64-encode',
  'base64-decoder': 'base64-decode',
  'url-encoder': 'url-encode',
  'url-decoder': 'url-decode',
  'html-entity-encoder': 'html-encode',
  'html-entity-decoder': 'html-decode',
}
for (const [slug, mode] of Object.entries(codecs)) {
  registry[slug] = withProps(() => import('./text/CodecTools'), 'CodecTool', { mode: mode as never })
}
registry['json-to-csv'] = withProps(() => import('./text/CodecTools'), 'JsonCsvTool', { direction: 'json-to-csv' })
registry['csv-to-json'] = withProps(() => import('./text/CodecTools'), 'JsonCsvTool', { direction: 'csv-to-json' })
registry['json-to-yaml'] = withProps(() => import('./text/CodecTools'), 'JsonYamlTool', { direction: 'json-to-yaml' })
registry['yaml-to-json'] = withProps(() => import('./text/CodecTools'), 'JsonYamlTool', { direction: 'yaml-to-json' })
registry['xml-formatter'] = component(() => import('./text/CodecTools'), 'XmlFormatterTool')
registry['markdown-preview'] = component(() => import('./text/CodecTools'), 'MarkdownPreviewTool')
registry['html-to-markdown'] = component(() => import('./text/CodecTools'), 'HtmlToMarkdownTool')

/* ------------------------------------------------ developer */
registry['hash-generator'] = component(() => import('./dev/DevTools'), 'HashTool')
registry['md5-generator'] = component(() => import('./dev/DevTools'), 'HashTool')
registry['sha256-generator'] = component(() => import('./dev/DevTools'), 'HashTool')
registry['uuid-generator'] = component(() => import('./dev/DevTools'), 'UuidTool')
registry['password-generator'] = component(() => import('./dev/DevTools'), 'PasswordTool')
registry['jwt-decoder'] = component(() => import('./dev/DevTools'), 'JwtTool')
registry['unix-timestamp-converter'] = component(() => import('./dev/DevTools'), 'TimestampTool')
registry['regex-tester'] = component(() => import('./dev/DevTools'), 'RegexTool')
registry['color-converter'] = component(() => import('./dev/DevTools'), 'ColorConverterTool')
registry['json-to-typescript'] = component(() => import('./dev/DevTools'), 'JsonToTsTool')
registry['text-diff'] = component(() => import('./dev/DevTools'), 'DiffTool')
registry['cron-expression-parser'] = component(() => import('./dev/DevTools'), 'CronTool')

/* ------------------------------------------------ calculators */
const calcSpecs: Record<string, string> = {
  'loan-calculator': 'loan',
  'mortgage-calculator': 'mortgage',
  'car-loan-calculator': 'car-loan',
  'compound-interest-calculator': 'compound-interest',
  'simple-interest-calculator': 'simple-interest',
  'savings-calculator': 'savings',
  'discount-calculator': 'discount',
  'gst-calculator': 'gst',
  'reverse-gst-calculator': 'reverse-gst',
  'tip-calculator': 'tip',
  'bmi-calculator': 'bmi',
  'fuel-cost-calculator': 'fuel-cost',
  'hourly-to-salary-calculator': 'hourly-to-salary',
  'percentage-increase-calculator': 'percentage-increase',
  'percentage-decrease-calculator': 'percentage-increase',
  'percentage-difference-calculator': 'percentage-difference',
  'percent-of-calculator': 'percent-of',
  'markup-calculator': 'markup',
  'profit-margin-calculator': 'profit-margin',
}
for (const [slug, id] of Object.entries(calcSpecs)) {
  registry[slug] = withProps(() => import('./calc/MathTools'), 'FormulaCalculator', { id: id as never })
}
const unitCategories: Record<string, string> = {
  'unit-converter': 'length',
  'length-converter': 'length',
  'weight-converter': 'weight',
  'data-storage-converter': 'data',
  'area-converter': 'area',
  'volume-converter': 'volume',
  'speed-converter': 'speed',
  'pressure-converter': 'pressure',
  'energy-converter': 'energy',
  'time-converter': 'time',
}
for (const [slug, category] of Object.entries(unitCategories)) {
  registry[slug] = withProps(() => import('./calc/MathTools'), 'UnitConverterTool', { category })
}
registry['temperature-converter'] = component(() => import('./calc/MathTools'), 'TemperatureTool')
registry['number-to-words'] = component(() => import('./calc/MathTools'), 'NumberWordsTool')
registry['roman-numeral-converter'] = component(() => import('./calc/MathTools'), 'RomanTool')
registry['random-number-generator'] = component(() => import('./calc/MathTools'), 'RandomTool')
registry['date-add-subtract'] = withProps(() => import('./calc/MathTools'), 'DateMathTool', { mode: 'add' })
registry['working-days-calculator'] = component(() => import('./calc/MathTools'), 'WorkingDaysTool')
registry['timezone-converter'] = component(() => import('./calc/MathTools'), 'TimeZoneTool')

/* ------------------------------------------------ audio */
registry['audio-converter'] = withProps(() => import('./audio/AudioTools'), 'AudioConverterTool', { to: 'mp3' })
registry['wav-to-mp3'] = withProps(() => import('./audio/AudioTools'), 'AudioConverterTool', { to: 'mp3', title: 'Select a WAV file' })
registry['m4a-to-mp3'] = withProps(() => import('./audio/AudioTools'), 'AudioConverterTool', { to: 'mp3', title: 'Select an M4A file' })
registry['mp3-to-wav'] = withProps(() => import('./audio/AudioTools'), 'AudioConverterTool', { to: 'wav', title: 'Select an MP3 file' })
registry['audio-trimmer'] = component(() => import('./audio/AudioTools'), 'AudioTrimTool')
registry['audio-joiner'] = component(() => import('./audio/AudioTools'), 'AudioJoinTool')
registry['audio-speed-changer'] = withProps(() => import('./audio/AudioTools'), 'AudioEffectTool', { mode: 'speed' })
registry['volume-booster'] = withProps(() => import('./audio/AudioTools'), 'AudioEffectTool', { mode: 'volume' })
registry['audio-fade-in-out'] = withProps(() => import('./audio/AudioTools'), 'AudioEffectTool', { mode: 'fade' })
registry['voice-recorder'] = component(() => import('./audio/AudioTools'), 'VoiceRecorderTool')
registry['mute-video'] = withProps(() => import('./video/VideoTools'), 'VideoTrimTool', { mute: true })

/* ------------------------------------------------ video */
registry['video-trimmer'] = component(() => import('./video/VideoTools'), 'VideoTrimTool')
registry['video-to-mp3'] = component(() => import('./video/VideoTools'), 'VideoToAudioTool')
registry['video-to-wav'] = component(() => import('./video/VideoTools'), 'VideoToAudioTool')
registry['compress-video'] = component(() => import('./video/VideoTools'), 'VideoCompressTool')
registry['video-metadata-viewer'] = component(() => import('./video/VideoTools'), 'VideoInfoTool')

/* ------------------------------------------------ documents */
registry['text-to-pdf'] = component(() => import('./docs/DocsTools'), 'TextToPdfTool')
registry['csv-viewer'] = component(() => import('./docs/DocsTools'), 'CsvViewerTool')

/* ------------------------------------------------ qr and barcode */
const qrTypes: Record<string, string> = {
  'wifi-qr-code-generator': 'wifi',
  'vcard-qr-code-generator': 'vcard',
  'whatsapp-qr-code': 'whatsapp',
  'sms-qr-code-generator': 'sms',
  'phone-qr-code-generator': 'phone',
  'location-qr-code-generator': 'location',
  'email-qr-code-generator': 'email',
  'event-qr-code-generator': 'event',
}
for (const [slug, type] of Object.entries(qrTypes)) {
  registry[slug] = withProps(() => import('./qr/QrTools'), 'QrPayloadTool', { type: type as never })
}
const barcodes: Record<string, string> = {
  'barcode-generator': 'CODE128',
  'ean13-barcode-generator': 'EAN13',
  'code128-barcode-generator': 'CODE128',
  'upc-barcode-generator': 'UPC',
}
for (const [slug, format] of Object.entries(barcodes)) {
  registry[slug] = withProps(() => import('./qr/QrTools'), 'BarcodeTool', { format: format as never })
}

/* ------------------------------------------------ archive */
registry['create-zip-file'] = component(() => import('./archive/ArchiveTools'), 'ZipCreatorTool')
registry['unzip-file'] = component(() => import('./archive/ArchiveTools'), 'UnzipTool')

/* The three original format converters need their own prop sets. */
registry['png-to-jpg'] = withProps(() => import('./image/ImageConvertTool'), 'ImageConvertTool', { from: 'png', to: 'jpg', showBackground: true })
registry['jpg-to-png'] = withProps(() => import('./image/ImageConvertTool'), 'ImageConvertTool', { from: 'jpg', to: 'png' })
registry['webp-to-jpg'] = withProps(() => import('./image/ImageConvertTool'), 'ImageConvertTool', { from: 'webp', to: 'jpg' })

export const TOOL_COMPONENTS = registry
