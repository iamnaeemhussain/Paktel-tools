/** Canvas + MediaRecorder based video processing that runs entirely in the browser. */
import { getAudioContext } from './audio'

export type VideoOptions = {
  start?: number
  end?: number
  maxWidth?: number
  bitrate?: number
  fps?: number
  mute?: boolean
}

export type VideoResult = {
  blob: Blob
  extension: 'webm' | 'mp4'
  width: number
  height: number
  duration: number
}

export function pickRecorderMime(): { mime: string; extension: 'webm' | 'mp4' } {
  const candidates: { mime: string; extension: 'webm' | 'mp4' }[] = [
    { mime: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mime: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mime: 'video/webm', extension: 'webm' },
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
    { mime: 'video/mp4', extension: 'mp4' },
  ]
  for (const candidate of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(candidate.mime)) return candidate
  }
  return { mime: '', extension: 'webm' }
}

export function loadVideo(file: File): Promise<{ video: HTMLVideoElement; url: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    video.preload = 'auto'
    video.playsInline = true
    video.muted = false
    video.src = url
    video.onloadedmetadata = () => resolve({ video, url })
    video.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('This video could not be opened. Try MP4 (H.264) or WebM — other codecs may not be supported by your browser.'))
    }
  })
}

/**
 * Re-encode a slice of a video by drawing frames to a canvas and recording the
 * canvas plus the original audio track with MediaRecorder.
 */
export async function processVideo(file: File, options: VideoOptions = {}, onProgress?: (done: number, total: number) => void): Promise<VideoResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Your browser does not support MediaRecorder, which this tool needs. Try a current version of Chrome, Edge, Firefox or Safari.')
  }
  const { video, url } = await loadVideo(file)
  const duration = Number.isFinite(video.duration) ? video.duration : 0
  const start = Math.max(0, Math.min(options.start ?? 0, duration))
  const end = Math.min(duration || Number.MAX_SAFE_INTEGER, options.end ?? duration)
  if (!duration) {
    URL.revokeObjectURL(url)
    throw new Error('The duration of this video could not be read, so it cannot be trimmed. Try re-saving it as MP4 first.')
  }
  if (end <= start) {
    URL.revokeObjectURL(url)
    throw new Error('The end time must be after the start time.')
  }

  const scale = Math.min(1, (options.maxWidth ?? video.videoWidth) / video.videoWidth)
  const width = Math.max(2, Math.round((video.videoWidth * scale) / 2) * 2)
  const height = Math.max(2, Math.round((video.videoHeight * scale) / 2) * 2)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    URL.revokeObjectURL(url)
    throw new Error('Canvas is not available in this browser.')
  }

  const canvasStream = canvas.captureStream(options.fps ?? 30)
  const stream = new MediaStream()
  canvasStream.getVideoTracks().forEach((t) => stream.addTrack(t))

  let audioCtx: AudioContext | null = null
  if (!options.mute) {
    try {
      audioCtx = getAudioContext()
      if (audioCtx.state === 'suspended') await audioCtx.resume()
      const source = audioCtx.createMediaElementSource(video)
      const destination = audioCtx.createMediaStreamDestination()
      source.connect(destination)
      destination.stream.getAudioTracks().forEach((t) => stream.addTrack(t))
    } catch {
      // Audio capture is best-effort; the video track still records.
      audioCtx = null
    }
  }

  const { mime, extension } = pickRecorderMime()
  const recorder = new MediaRecorder(stream, {
    ...(mime ? { mimeType: mime } : {}),
    ...(options.bitrate ? { videoBitsPerSecond: options.bitrate } : {}),
  })
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data)
  }

  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mime || 'video/webm' }))
  })

  video.currentTime = start
  await new Promise<void>((resolve) => {
    video.onseeked = () => resolve()
  })

  recorder.start(250)
  await video.play()

  let raf = 0
  await new Promise<void>((resolve) => {
    const draw = () => {
      if (video.ended || video.currentTime >= end) {
        cancelAnimationFrame(raf)
        resolve()
        return
      }
      ctx.drawImage(video, 0, 0, width, height)
      onProgress?.(Math.max(0, video.currentTime - start), end - start)
      raf = requestAnimationFrame(draw)
    }
    draw()
  })

  video.pause()
  recorder.stop()
  const blob = await done
  stream.getTracks().forEach((t) => t.stop())
  if (audioCtx) await audioCtx.close().catch(() => undefined)
  URL.revokeObjectURL(url)
  return { blob, extension, width, height, duration: end - start }
}

export type VideoInfo = { duration: number; width: number; height: number; type: string; size: number }

export async function readVideoInfo(file: File): Promise<VideoInfo> {
  const { video, url } = await loadVideo(file)
  const info: VideoInfo = {
    duration: Number.isFinite(video.duration) ? video.duration : 0,
    width: video.videoWidth,
    height: video.videoHeight,
    type: file.type || 'unknown',
    size: file.size,
  }
  URL.revokeObjectURL(url)
  return info
}
