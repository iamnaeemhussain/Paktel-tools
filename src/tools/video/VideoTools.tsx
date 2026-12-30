import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes, outputFileNameSafe } from '../../lib/utils'
import { decodeAudioFile, encodeMp3, encodeWav, formatDuration, AUDIO_ACCEPT } from '../../lib/audio'
import { processVideo, readVideoInfo, type VideoInfo } from '../../lib/video'

const VIDEO_ACCEPT = 'video/*,.mp4,.webm,.mov,.m4v,.mkv,.ogv'

function VideoBar({ file, onReset, onProgress, progress }: { file: File; onReset: () => void; progress?: string; onProgress?: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 p-3">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink-50 text-xs font-bold text-gold-700">VID</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink-900">{file.name}</p>
        <p className="text-xs text-slate-500">{formatBytes(file.size)} · {progress ?? 'ready'}</p>
      </div>
      {onProgress ? <Button variant="ghost" size="sm" onClick={onProgress}>Cancel</Button> : <Button variant="ghost" size="sm" onClick={onReset}>Change file</Button>}
    </div>
  )
}

function useVideoFile() {
  const [file, setFile] = useState<File | null>(null)
  const [info, setInfo] = useState<VideoInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = async (files: File[]) => {
    setError(null)
    setInfo(null)
    setBusy(true)
    try {
      const details = await readVideoInfo(files[0])
      setFile(files[0])
      setInfo(details)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return { file, info, error, busy, load, setError, reset: () => { setFile(null); setInfo(null) } }
}

function VideoExport({ run, filename }: { run: () => Promise<{ blob: Blob; extension: string }>; filename: (ext: string) => string }) {
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [result, setResult] = useState<{ blob: Blob; ext: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={async () => {
            setBusy(true)
            setError(null)
            setProgress('Starting…')
            try {
              const out = await run()
              setResult({ blob: out.blob, ext: out.extension })
            } catch (err) {
              setError(errorMessage(err))
            } finally {
              setBusy(false)
              setProgress('')
            }
          }}
          disabled={busy}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? 'Processing video…' : 'Process video'}
        </Button>
        {result && (
          <Button variant="secondary" onClick={() => downloadBlob(result.blob, filename(result.ext))}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download ({formatBytes(result.blob.size)})
          </Button>
        )}
      </div>
      {busy && <Alert tone="info">Video is re-encoded in real time — a 2-minute clip takes about 2 minutes. Keep this tab in the foreground.</Alert>}
      {progress && <p className="text-xs text-slate-500">{progress}</p>}
      {error && <Alert tone="error">{error}</Alert>}
      {result && <Alert tone="success">Done. The output is a re-encoded file, not a lossless cut — some quality is lost in the process.</Alert>}
    </div>
  )
}

/* ------------------------------------------------------------------ trim */
export function VideoTrimTool({ mute = false }: { mute?: boolean }) {
  const { file, info, error, busy, load, reset } = useVideoFile()
  const [start, setStart] = useState(0)
  const [end, setEnd] = useState(0)
  const [muteOutput, setMuteOutput] = useState(mute)
  const [quality, setQuality] = useState(2_500_000)

  if (!file || !info) {
    return (
      <div className="space-y-3">
        <FileDropzone accept={VIDEO_ACCEPT} onFiles={load} title="Select a video" hint="MP4 (H.264) and WebM work in every modern browser. Videos stay on your device." />
        {busy && <Alert tone="info">Reading video details…</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    )
  }

  const duration = info.duration || 0
  const effectiveEnd = end > 0 ? Math.min(end, duration) : duration
  const sizePct = info.width && info.height ? Math.round((effectiveEnd - start) / duration * 100) : 0

  return (
    <div className="space-y-4">
      <VideoBar file={file} onReset={reset} />
      <div className="rounded-xl border border-sand-200 bg-black/90 p-2">
        <video src={URL.createObjectURL(file)} controls className="mx-auto max-h-[360px] w-full rounded-lg" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`Start — ${formatDuration(start)}`} htmlFor="vt-start">
          <input id="vt-start" type="range" min={0} max={duration} step={0.1} value={start} onChange={(e) => setStart(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label={`End — ${formatDuration(effectiveEnd)}`} htmlFor="vt-end">
          <input id="vt-end" type="range" min={0} max={duration} step={0.1} value={end || duration} onChange={(e) => setEnd(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label="Video quality" htmlFor="vt-quality">
          <select id="vt-quality" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className={inputClass}>
            <option value={1_000_000}>Small file · 1 Mbps</option>
            <option value={2_500_000}>Balanced · 2.5 Mbps</option>
            <option value={5_000_000}>High · 5 Mbps</option>
          </select>
        </Field>
        <label className="flex items-end gap-2 pb-2 text-sm text-slate-700">
          <input type="checkbox" checked={muteOutput} onChange={(e) => setMuteOutput(e.target.checked)} className="h-4 w-4" /> Remove audio track
        </label>
      </div>
      <p className="text-sm text-slate-600">
        Output length <strong>{formatDuration(Math.max(0, effectiveEnd - start))}</strong> ({sizePct}% of the original) · {info.width}×{info.height} · {formatDuration(duration)} source
      </p>
      <VideoExport
        filename={(ext) => outputFileNameSafe(file.name, ext)}
        run={async () => {
          const result = await processVideo(file, { start, end: effectiveEnd, bitrate: quality, mute: muteOutput })
          return { blob: result.blob, extension: result.extension }
        }}
      />
      {effectiveEnd <= start && <Alert tone="error">The end time must be after the start time.</Alert>}
    </div>
  )
}

/* ------------------------------------------------------------------ compress */
export function VideoCompressTool() {
  const { file, info, error, busy, load, reset } = useVideoFile()
  const [maxWidth, setMaxWidth] = useState(1280)
  const [bitrate, setBitrate] = useState(1_200_000)
  const [fps, setFps] = useState(30)

  if (!file || !info) {
    return (
      <div className="space-y-3">
        <FileDropzone accept={VIDEO_ACCEPT} onFiles={load} title="Select a video" hint="Reduce resolution and bitrate to shrink the file for messaging and email." />
        {busy && <Alert tone="info">Reading video details…</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <VideoBar file={file} onReset={reset} />
      <p className="text-sm text-slate-600">Source: {info.width}×{info.height} · {formatDuration(info.duration)} · {formatBytes(info.size)}</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Maximum width" htmlFor="vc-width">
          <select id="vc-width" value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value))} className={inputClass}>
            <option value={640}>640 px (very small)</option>
            <option value={854}>854 px (480p)</option>
            <option value={1280}>1280 px (720p)</option>
            <option value={1920}>1920 px (1080p)</option>
            <option value={info.width}>Original ({info.width} px)</option>
          </select>
        </Field>
        <Field label="Bitrate" htmlFor="vc-bitrate">
          <select id="vc-bitrate" value={bitrate} onChange={(e) => setBitrate(Number(e.target.value))} className={inputClass}>
            <option value={500_000}>Low · 0.5 Mbps</option>
            <option value={1_200_000}>Medium · 1.2 Mbps</option>
            <option value={2_500_000}>High · 2.5 Mbps</option>
          </select>
        </Field>
        <Field label="Frame rate" htmlFor="vc-fps">
          <select id="vc-fps" value={fps} onChange={(e) => setFps(Number(e.target.value))} className={inputClass}>
            <option value={15}>15 fps</option>
            <option value={24}>24 fps</option>
            <option value={30}>30 fps</option>
          </select>
        </Field>
      </div>
      <VideoExport
        filename={(ext) => `pak-tel-compressed.${ext}`}
        run={async () => {
          const result = await processVideo(file, { maxWidth: Math.min(maxWidth, info.width), bitrate, fps })
          return { blob: result.blob, extension: result.extension }
        }}
      />
      <Alert tone="info">
        Compression uses your browser’s built-in encoder (usually VP9/Opus in WebM). The result is often smaller than the original, but not always — compare sizes before deleting the source.
      </Alert>
    </div>
  )
}

/* ------------------------------------------------------------------ extract audio */
export function VideoToAudioTool() {
  const { file, info, error, busy, load, reset, setError } = useVideoFile()
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3')
  const [result, setResult] = useState<Blob | null>(null)
  const [working, setWorking] = useState(false)
  const [progress, setProgress] = useState('')
  const [decodeFallback, setDecodeFallback] = useState(false)

  if (!file || !info) {
    return (
      <div className="space-y-3">
        <FileDropzone accept={VIDEO_ACCEPT} onFiles={load} title="Select a video" hint="Audio is extracted and re-encoded in this tab." />
        {busy && <Alert tone="info">Reading video details…</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    )
  }

  const extract = async () => {
    setWorking(true)
    setError(null)
    setResult(null)
    setDecodeFallback(false)
    try {
      setProgress('Decoding the audio track…')
      let buffer: AudioBuffer
      try {
        buffer = await decodeAudioFile(file)
      } catch {
        setDecodeFallback(true)
        setProgress('The audio track could not be decoded directly. Re-encoding the video to capture its sound — this runs in real time…')
        const processed = await processVideo(file, { mute: false })
        buffer = await decodeAudioFile(processed.blob)
      }
      setProgress(format === 'mp3' ? 'Encoding MP3…' : 'Writing WAV…')
      setResult(format === 'mp3' ? await encodeMp3(buffer, 192) : encodeWav(buffer))
    } catch (err) {
      setError(
        `${errorMessage(err)} Browsers can only decode the audio codecs they support — AAC in MP4 and Opus in WebM usually work, while some AVI or MKV files cannot be read.`,
      )
    } finally {
      setWorking(false)
      setProgress('')
    }
  }

  return (
    <div className="space-y-4">
      <VideoBar file={file} onReset={reset} />
      <p className="text-sm text-slate-600">{info.width}×{info.height} · {formatDuration(info.duration)} · {formatBytes(info.size)}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Audio format" htmlFor="vta-format">
          <select id="vta-format" value={format} onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')} className={inputClass}>
            <option value="mp3">MP3 (192 kbps)</option>
            <option value="wav">WAV (16-bit PCM)</option>
          </select>
        </Field>
        <div className="flex items-end">
          <Button onClick={extract} disabled={working}>
            {working ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {working ? 'Working…' : 'Extract audio'}
          </Button>
        </div>
      </div>
      {progress && <Alert tone="info">{progress}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {decodeFallback && !working && <Alert tone="warn">The direct audio decode failed, so the tool recorded the video’s audio in real time instead. That takes as long as the video itself.</Alert>}
      {result && (
        <div className="flex flex-wrap items-center gap-3">
          <audio controls src={URL.createObjectURL(result)} className="min-w-[240px] flex-1" />
          <Button variant="secondary" onClick={() => downloadBlob(result, outputFileNameSafe(file.name, format))}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download {format.toUpperCase()} ({formatBytes(result.size)})
          </Button>
        </div>
      )}
      <p className="text-xs text-slate-500">Video is never uploaded. Extraction and encoding happen with the Web Audio and WebCodecs-free JavaScript path in your browser.</p>
      <input type="file" accept={AUDIO_ACCEPT} className="hidden" aria-hidden="true" tabIndex={-1} />
    </div>
  )
}

/* ------------------------------------------------------------------ info */
export function VideoInfoTool() {
  const { file, info, error, busy, load, reset } = useVideoFile()
  return (
    <div className="space-y-4">
      {!file ? (
        <FileDropzone accept={VIDEO_ACCEPT} onFiles={load} title="Select a video" hint="Reads duration, resolution, aspect ratio and size locally." />
      ) : (
        <>
          <VideoBar file={file} onReset={reset} />
          {busy && <Alert tone="info">Reading details…</Alert>}
          {info && (
            <>
              <video src={URL.createObjectURL(file)} controls className="mx-auto max-h-[360px] w-full rounded-xl bg-black" />
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { k: 'Duration', v: formatDuration(info.duration) },
                  { k: 'Resolution', v: `${info.width} × ${info.height}` },
                  { k: 'Aspect ratio', v: `${(info.width / info.height).toFixed(3)} (${aspectLabel(info.width, info.height)})` },
                  { k: 'File size', v: formatBytes(info.size) },
                  { k: 'MIME type', v: info.type },
                  { k: 'Megapixels per frame', v: ((info.width * info.height) / 1_000_000).toFixed(2) },
                ].map((row) => (
                  <div key={row.k} className="rounded-xl border border-sand-200 bg-white p-3">
                    <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{row.k}</dt>
                    <dd className="text-sm font-semibold text-ink-900">{row.v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      <p className="text-xs text-slate-500">Browsers expose only the metadata they decode themselves — codec details and bitrate are not available without parsing the container.</p>
    </div>
  )
}

function aspectLabel(w: number, h: number) {
  if (!w || !h) return 'unknown'
  const ratio = w / h
  const known: [number, string][] = [[16 / 9, '16:9'], [9 / 16, '9:16'], [4 / 3, '4:3'], [1, '1:1'], [21 / 9, '21:9']]
  const match = known.find(([r]) => Math.abs(r - ratio) < 0.02)
  return match ? match[1] : 'custom'
}
