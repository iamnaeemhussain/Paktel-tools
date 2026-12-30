/** Compact MD5 implementation (public-domain style). Returns lowercase hex. */
export function md5(input: string): string {
  const bytes = new TextEncoder().encode(input)
  const words: number[] = []
  for (let i = 0; i < bytes.length; i++) words[i >> 2] = (words[i >> 2] ?? 0) | (bytes[i] << ((i % 4) * 8))
  const bitLength = bytes.length * 8
  words[bitLength >> 5] = (words[bitLength >> 5] ?? 0) | (0x80 << (bitLength % 32))
  const totalWords = Math.ceil((bytes.length + 9) / 64) * 16
  for (let i = 0; i < totalWords; i++) if (words[i] === undefined) words[i] = 0
  words[totalWords - 2] = bitLength
  words[totalWords - 1] = Math.floor(bitLength / 0x100000000)

  let a = 0x67452301
  let b = 0xefcdab89
  let c = 0x98badcfe
  let d = 0x10325476

  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000))

  for (let i = 0; i < words.length; i += 16) {
    const oldA = a
    const oldB = b
    const oldC = c
    const oldD = d
    for (let j = 0; j < 64; j++) {
      let f: number
      let g: number
      if (j < 16) {
        f = (b & c) | (~b & d)
        g = j
      } else if (j < 32) {
        f = (d & b) | (~d & c)
        g = (5 * j + 1) % 16
      } else if (j < 48) {
        f = b ^ c ^ d
        g = (3 * j + 5) % 16
      } else {
        f = c ^ (b | ~d)
        g = (7 * j) % 16
      }
      const tmp = d
      d = c
      c = b
      const sum = (a + f + K[j] + (words[i + g] ?? 0)) | 0
      const shift = S[(j >> 4) * 4 + (j % 4)]
      b = (b + ((sum << shift) | (sum >>> (32 - shift)))) | 0
      a = tmp
    }
    a = (a + oldA) | 0
    b = (b + oldB) | 0
    c = (c + oldC) | 0
    d = (d + oldD) | 0
  }

  return [a, b, c, d].map((word) => [0, 8, 16, 24].map((shift) => ((word >>> shift) & 255).toString(16).padStart(2, '0')).join('')).join('')
}
