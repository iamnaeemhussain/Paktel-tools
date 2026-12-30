/** Shared audio decoding / encoding helpers for the audio and video tools. */

export const AUDIO_ACCEPT = 'audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.flac,.opus,.webm'

let context: AudioContext | null = null

export function getAudioContext(): AudioContext {
  if (!context || context.state === 'closed') {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    context = new Ctor()
  }
  return context
}

/** Decode any container the browser supports (MP3, WAV, M4A/AAC, OGG, FLAC, WebM). */
export async function decodeAudioFile(file: Blob): Promise<AudioBuffer> {
  const bytes = await file.arrayBuffer()
  const ctx = getAudioContext()
  try {
    return await ctx.decodeAudioData(bytes.slice(0))
  } catch {
    throw new Error(
      'This file could not be decoded by your browser. Try MP3, WAV, M4A/AAC, OGG or FLAC — some formats (and most video files) are not supported by every browser’s decoder.',
    )
  }
}

export function bufferToMono(buffer: AudioBuffer, channel: 'mono' | 'stereo' = 'stereo'): AudioBuffer {
  if (channel === 'stereo' || buffer.numberOfChannels === 1) return buffer
  const ctx = getAudioContext()
  const out = ctx.createBuffer(1, buffer.length, buffer.sampleRate)
  const src = buffer.getChannelData(0)
  const src2 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : src
  const dst = out.getChannelData(0)
  for (let i = 0; i < buffer.length; i++) dst[i] = (src[i] + src2[i]) / 2
  return out
}

/** Encode an AudioBuffer to MP3 using the LAME encoder compiled to JavaScript. */
export async function encodeMp3(buffer: AudioBuffer, kbps = 192): Promise<Blob> {
  const channels = Math.min(2, buffer.numberOfChannels)
  const sampleRate = buffer.sampleRate
  const module = await import('@breezystack/lamejs')
  const Encoder = module.Mp3Encoder ?? module.default?.Mp3Encoder
  if (!Encoder) throw new Error('The MP3 encoder failed to load.')
  const encoder = new Encoder(channels, sampleRate, kbps)
  const left = toInt16(buffer.getChannelData(0))
  const right = channels === 2 ? toInt16(buffer.getChannelData(1)) : undefined
  const blockSize = 1152
  const chunks: Uint8Array[] = []
  for (let i = 0; i < left.length; i += blockSize) {
    const l = left.subarray(i, i + blockSize)
    const r = right ? right.subarray(i, i + blockSize) : undefined
    const encoded = r ? encoder.encodeBuffer(l, r) : encoder.encodeBuffer(l)
    if (encoded.length) chunks.push(new Uint8Array(encoded))
  }
  const tail = encoder.flush()
  if (tail.length) chunks.push(new Uint8Array(tail))
  return new Blob(chunks as BlobPart[], { type: 'audio/mpeg' })
}

function toInt16(data: Float32Array): Int16Array {
  const out = new Int16Array(data.length)
  for (let i = 0; i < data.length; i++) {
    const s = Math.max(-1, Math.min(1, data[i]))
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff
  }
  return out
}

/** Write an AudioBuffer to a 16-bit PCM WAV file. */
export function encodeWav(buffer: AudioBuffer): Blob {
  const channels = Math.min(2, buffer.numberOfChannels)
  const frames = buffer.length
  const bytesPerSample = 2
  const blockAlign = channels * bytesPerSample
  const dataSize = frames * blockAlign
  const view = new DataView(new ArrayBuffer(44 + dataSize))
  const writeString = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i))
  }
  writeString(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, channels, true)
  view.setUint32(24, buffer.sampleRate, true)
  view.setUint32(28, buffer.sampleRate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, 16, true)
  writeString(36, 'data')
  view.setUint32(40, dataSize, true)
  const data = Array.from({ length: channels }, (_, c) => buffer.getChannelData(c))
  let offset = 44
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++) {
      const s = Math.max(-1, Math.min(1, data[c][i]))
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      offset += 2
    }
  }
  return new Blob([view.buffer], { type: 'audio/wav' })
}

/** Slice an AudioBuffer between two times (seconds). */
export function sliceBuffer(buffer: AudioBuffer, start: number, end: number): AudioBuffer {
  const ctx = getAudioContext()
  const sr = buffer.sampleRate
  const from = Math.max(0, Math.min(buffer.duration, start))
  const to = Math.max(from + 0.01, Math.min(buffer.duration, end))
  const length = Math.floor((to - from) * sr)
  const out = ctx.createBuffer(buffer.numberOfChannels, Math.max(1, length), sr)
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    out.getChannelData(c).set(buffer.getChannelData(c).subarray(Math.floor(from * sr), Math.floor(from * sr) + length))
  }
  return out
}

/** Join several buffers into one, padding with silence where channel counts differ. */
export function joinBuffers(buffers: AudioBuffer[]): AudioBuffer {
  const ctx = getAudioContext()
  const sampleRate = Math.max(...buffers.map((b) => b.sampleRate))
  const channels = Math.max(...buffers.map((b) => b.numberOfChannels))
  const length = buffers.reduce((sum, b) => sum + Math.ceil((b.length / b.sampleRate) * sampleRate), 0)
  const out = ctx.createBuffer(channels, length, sampleRate)
  let offset = 0
  for (const b of buffers) {
    for (let c = 0; c < channels; c++) {
      const src = b.getChannelData(Math.min(c, b.numberOfChannels - 1))
      out.getChannelData(c).set(src, offset)
    }
    offset += Math.ceil((b.length / b.sampleRate) * sampleRate)
  }
  return out
}

/** Offline processing: rate change, gain, fade-in and fade-out. */
export async function processBuffer(
  buffer: AudioBuffer,
  options: { rate?: number; gain?: number; fadeIn?: number; fadeOut?: number; mono?: boolean },
): Promise<AudioBuffer> {
  const rate = options.rate ?? 1
  const channels = options.mono ? 1 : buffer.numberOfChannels
  const length = Math.max(1, Math.ceil(buffer.length / rate))
  const Offline = window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext
  const offline = new Offline(channels, length, buffer.sampleRate)
  const source = offline.createBufferSource()
  source.buffer = buffer
  source.playbackRate.value = rate

  const gainNode = offline.createGain()
  const gain = options.gain ?? 1
  const fadeIn = options.fadeIn ?? 0
  const fadeOut = options.fadeOut ?? 0
  const duration = length / buffer.sampleRate

  gainNode.gain.setValueAtTime(fadeIn > 0 ? 0 : gain, 0)
  if (fadeIn > 0) gainNode.gain.linearRampToValueAtTime(gain, Math.min(duration, fadeIn))
  if (fadeOut > 0) {
    gainNode.gain.setValueAtTime(gain, Math.max(0, duration - fadeOut))
    gainNode.gain.linearRampToValueAtTime(0, duration)
  }

  const merger = offline.createChannelMerger(channels)
  source.connect(gainNode)
  if (options.mono && buffer.numberOfChannels > 1) {
    gainNode.connect(offline.destination)
  } else {
    gainNode.connect(merger)
    merger.connect(offline.destination)
  }
  source.start(0)
  return offline.startRendering()
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '—'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const ms = Math.round((seconds % 1) * 1000)
  return `${h ? `${h}:` : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(3, '0')}`
}
