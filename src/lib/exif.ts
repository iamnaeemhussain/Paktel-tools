export type ExifTag = { tag: number; label: string; value: string }

const TAGS: Record<number, string> = {
  0x010f: 'Camera make',
  0x0110: 'Camera model',
  0x0112: 'Orientation',
  0x011a: 'X resolution',
  0x011b: 'Y resolution',
  0x0128: 'Resolution unit',
  0x0131: 'Software',
  0x0132: 'Date and time',
  0x013b: 'Artist',
  0x8298: 'Copyright',
  0x829a: 'Exposure time',
  0x829d: 'F-number',
  0x8822: 'Exposure program',
  0x8827: 'ISO speed',
  0x9003: 'Date original',
  0x9004: 'Date digitised',
  0x9201: 'Shutter speed',
  0x9202: 'Aperture',
  0x9207: 'Metering mode',
  0x9209: 'Flash',
  0x920a: 'Focal length',
  0x9286: 'User comment',
  0xa002: 'Pixel width',
  0xa003: 'Pixel height',
  0xa402: 'Exposure mode',
  0xa403: 'White balance',
  0xa405: 'Focal length (35mm)',
  0xa434: 'Lens model',
  0x0001: 'GPS latitude ref',
  0x0002: 'GPS latitude',
  0x0003: 'GPS longitude ref',
  0x0004: 'GPS longitude',
  0x0005: 'GPS altitude ref',
  0x0006: 'GPS altitude',
  0x0007: 'GPS timestamp',
  0x8769: 'Exposure info',
  0x8825: 'GPS info',
}

const ORIENTATION: Record<number, string> = {
  1: 'Normal',
  2: 'Mirrored horizontally',
  3: 'Rotated 180°',
  4: 'Mirrored vertically',
  5: 'Mirrored and rotated 90° CW',
  6: 'Rotated 90° CW',
  7: 'Mirrored and rotated 90° CCW',
  8: 'Rotated 90° CCW',
}

function readValue(view: DataView, entry: number, little: boolean): string | null {
  const type = view.getUint16(entry + 2, little)
  const count = view.getUint32(entry + 4, little)
  const size = type === 3 ? 2 : type === 4 ? 4 : type === 5 ? 8 : 1
  const total = size * count
  const valueOffset = total > 4 ? view.getUint32(entry + 8, little) : entry + 8
  if (valueOffset + total > view.byteLength) return null

  switch (type) {
    case 2: {
      let str = ''
      for (let i = 0; i < count; i++) {
        const code = view.getUint8(valueOffset + i)
        if (code === 0) break
        str += String.fromCharCode(code)
      }
      return str.trim() || null
    }
    case 3:
      return String(view.getUint16(valueOffset, little))
    case 4:
      return String(view.getUint32(valueOffset, little))
    case 5: {
      const num = view.getUint32(valueOffset, little)
      const den = view.getUint32(valueOffset + 4, little)
      if (!den) return null
      const result = num / den
      return result >= 1 ? String(Math.round(result * 100) / 100) : `1/${Math.round(1 / result)}`
    }
    default:
      return null
  }
}

function readIfd(view: DataView, offset: number, little: boolean, out: ExifTag[], depth = 0) {
  if (depth > 3 || offset + 2 > view.byteLength) return
  const count = view.getUint16(offset, little)
  for (let i = 0; i < count; i++) {
    const entry = offset + 2 + i * 12
    if (entry + 12 > view.byteLength) return
    const tag = view.getUint16(entry, little)
    if (tag === 0x8769 || tag === 0x8825) {
      const sub = view.getUint32(entry + 8, little)
      readIfd(view, sub, little, out, depth + 1)
      continue
    }
    const label = TAGS[tag]
    if (!label) continue
    let value = readValue(view, entry, little)
    if (!value) continue
    if (tag === 0x0112) value = ORIENTATION[Number(value)] ?? value
    if (tag === 0x829a) value = `${value} s`
    if (tag === 0x829d) value = `f/${value}`
    if (tag === 0x920a) value = `${value} mm`
    if (tag === 0xa405) value = `${value} mm`
    out.push({ tag, label, value })
  }
}

/** Minimal EXIF reader for JPEG files (IFD0, Exif and GPS sub-IFDs). */
export function readExif(buffer: ArrayBuffer): ExifTag[] | null {
  const view = new DataView(buffer)
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return null
  let offset = 2
  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset)
    if (marker === 0xffe1) {
      const length = view.getUint16(offset + 2)
      const start = offset + 4
      if (start + 6 <= view.byteLength && view.getUint32(start) === 0x45786966) {
        const tiff = start + 6
        const little = view.getUint16(tiff) === 0x4949
        const ifd0 = view.getUint32(tiff + 4, little)
        const out: ExifTag[] = []
        try {
          readIfd(view, tiff + ifd0, little, out)
        } catch {
          return out.length ? out : null
        }
        return out
      }
      offset += 2 + length
    } else if ((marker & 0xff00) === 0xff00) {
      if (offset + 4 > view.byteLength) break
      offset += 2 + view.getUint16(offset + 2)
    } else {
      break
    }
  }
  return null
}
