import { useCallback, useMemo, useRef, useState } from 'react'
import { Download, Loader2, Mic, Square, Trash2 } from 'lucide-react'
import { FileDropzone } from '../../components/tools/FileDropzone'
import { Alert, Field, inputClass } from '../../components/tools/ToolUI'
import { Button } from '../../components/ui/Button'
import { downloadBlob, errorMessage, formatBytes, outputFileNameSafe } from '../../lib/utils'
import { AUDIO_ACCEPT, bufferToMono, decodeAudioFile, encodeMp3, encodeWav, formatDuration, joinBuffers, processBuffer, sliceBuffer } from '../../lib/audio'

type Decoded = { file: File; buffer: AudioBuffer; url: string }

function useDecodedAudio() {
  const [audio, setAudio] = useState<Decoded | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (files: File[]) => {
    const file = files[0]
    setBusy(true)
    setError(null)
    try {
      const buffer = await decodeAudioFile(file)
      setAudio((prev) => {
        if (prev) URL.revokeObjectURL(prev.url)
        return { file, buffer, url: URL.createObjectURL(file) }
      })
    } catch (err) {
      setError(errorMessage(err))
      setAudio(null)
    } finally {
      setBusy(false)
    }
  }, [])

  const reset = () => {
    if (audio) URL.revokeObjectURL(audio.url)
    setAudio(null)
  }

  return { audio, busy, error, load, reset, setError }
}

function AudioBar({ audio, onReset }: { audio: Decoded; onReset: () => void }) {
  return (
    <div className="space-y-2 rounded-xl border border-sand-200 bg-sand-50 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-gold-50 text-xs font-bold text-ink-800">AUD</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{audio.file.name}</p>
          <p className="text-xs text-slate-500">
            {formatDuration(audio.buffer.duration)} · {audio.buffer.numberOfChannels === 1 ? 'mono' : 'stereo'} · {(audio.buffer.sampleRate / 1000).toFixed(1)} kHz · {formatBytes(audio.file.size)}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset}><Trash2 className="h-4 w-4" aria-hidden="true" /> Change</Button>
      </div>
      <audio controls src={audio.url} className="w-full" />
    </div>
  )
}

function ExportBar({ build, filename, disabled }: { build: () => Promise<Blob>; filename: string; disabled?: boolean }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Blob | null>(null)

  const run = async () => {
    setBusy(true)
    setError(null)
    try {
      setResult(await build())
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button onClick={run} disabled={busy || disabled}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} {busy ? 'Processing audio…' : 'Render and download'}
        </Button>
        {result && (
          <Button variant="secondary" onClick={() => downloadBlob(result, filename)}>
            <Download className="h-4 w-4" aria-hidden="true" /> Save {formatBytes(result.size)}
          </Button>
        )}
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {result && <Alert tone="success">Your file is ready. Encoding happened entirely in this tab.</Alert>}
    </div>
  )
}

/* ------------------------------------------------------------------ converter */
export function AudioConverterTool({ to, title }: { to: 'mp3' | 'wav'; title?: string }) {
  const { audio, busy, error, load, reset } = useDecodedAudio()
  const [bitrate, setBitrate] = useState(192)
  const [mono, setMono] = useState(false)

  if (!audio) {
    return (
      <div className="space-y-3">
        <FileDropzone accept={AUDIO_ACCEPT} onFiles={load} title={title ?? 'Select an audio file'} hint="MP3, WAV, M4A/AAC, OGG, FLAC and WebM are decoded by your browser." />
        {busy && <Alert tone="info">Decoding audio…</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    )
  }

  const build = async () => {
    const buffer = mono ? bufferToMono(audio.buffer, 'mono') : audio.buffer
    return to === 'mp3' ? encodeMp3(buffer, bitrate) : encodeWav(buffer)
  }

  return (
    <div className="space-y-4">
      <AudioBar audio={audio} onReset={reset} />
      <div className="grid gap-4 sm:grid-cols-2">
        {to === 'mp3' && (
          <Field label={`MP3 bitrate — ${bitrate} kbps`} htmlFor="ac-bitrate" hint="192 kbps is transparent for most listeners; 320 kbps is archival quality.">
            <input id="ac-bitrate" type="range" min={96} max={320} step={32} value={bitrate} onChange={(e) => setBitrate(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
        )}
        <label className="flex items-center gap-2 self-end text-sm text-slate-700">
          <input type="checkbox" checked={mono} onChange={(e) => setMono(e.target.checked)} className="h-4 w-4" /> Convert to mono (half the size)
        </label>
      </div>
      <ExportBar build={build} filename={outputFileNameSafe(audio.file.name, to)} />
      <p className="text-xs text-slate-500">
        {to === 'mp3'
          ? 'MP3 encoding uses the LAME encoder compiled to JavaScript. It runs at roughly 5–20× real time depending on your device.'
          : 'WAV output is uncompressed 16-bit PCM, so files are much larger than MP3 but lossless.'}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ trimmer */
export function AudioTrimTool() {
  const { audio, busy, error, load, reset } = useDecodedAudio()
  const [start, setStart] = useState(0)
  const [end, setEnd] = useState(0)
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3')
  const [preview, setPreview] = useState<HTMLAudioElement | null>(null)

  if (!audio) {
    return (
      <div className="space-y-3">
        <FileDropzone accept={AUDIO_ACCEPT} onFiles={load} title="Select an audio file" hint="Cut a ringtone, podcast clip or voice note. Nothing is uploaded." />
        {busy && <Alert tone="info">Decoding audio…</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    )
  }

  const duration = audio.buffer.duration
  const effectiveEnd = end > 0 ? Math.min(end, duration) : duration

  return (
    <div className="space-y-4">
      <AudioBar
        audio={audio}
        onReset={() => {
          reset()
          setStart(0)
          setEnd(0)
        }}
      />
      <audio ref={setPreview} src={audio.url} className="hidden" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`Start — ${formatDuration(start)}`} htmlFor="at-start">
          <input id="at-start" type="range" min={0} max={duration} step={0.01} value={start} onChange={(e) => setStart(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label={`End — ${formatDuration(effectiveEnd)}`} htmlFor="at-end">
          <input id="at-end" type="range" min={0} max={duration} step={0.01} value={end || duration} onChange={(e) => setEnd(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
        </Field>
        <Field label="Output format" htmlFor="at-format">
          <select id="at-format" value={format} onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')} className={inputClass}>
            <option value="mp3">MP3</option>
            <option value="wav">WAV</option>
          </select>
        </Field>
        <div className="flex items-end gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              if (!preview) return
              preview.currentTime = start
              void preview.play()
              const stopAt = effectiveEnd
              const onTime = () => {
                if (preview.currentTime >= stopAt) {
                  preview.pause()
                  preview.removeEventListener('timeupdate', onTime)
                }
              }
              preview.addEventListener('timeupdate', onTime)
            }}
          >
            Preview selection
          </Button>
        </div>
      </div>
      <p className="text-sm text-slate-600">
        Selected length: <strong>{formatDuration(Math.max(0, effectiveEnd - start))}</strong>
      </p>
      <ExportBar
        build={async () => {
          const sliced = sliceBuffer(audio.buffer, start, effectiveEnd)
          return format === 'mp3' ? encodeMp3(sliced, 192) : encodeWav(sliced)
        }}
        filename={outputFileNameSafe(audio.file.name, format)}
        disabled={effectiveEnd <= start}
      />
      {effectiveEnd <= start && <Alert tone="error">The end point must be after the start point.</Alert>}
    </div>
  )
}

/* ------------------------------------------------------------------ joiner */
export function AudioJoinTool() {
  const [items, setItems] = useState<{ file: File; buffer: AudioBuffer }[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3')

  const add = async (files: File[]) => {
    setBusy(true)
    setError(null)
    try {
      const decoded = await Promise.all(files.map(async (file) => ({ file, buffer: await decodeAudioFile(file) })))
      setItems((prev) => [...prev, ...decoded])
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const move = (index: number, direction: -1 | 1) => {
    const next = [...items]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setItems(next)
  }

  const total = items.reduce((sum, item) => sum + item.buffer.duration, 0)

  return (
    <div className="space-y-4">
      <FileDropzone accept={AUDIO_ACCEPT} multiple onFiles={add} title="Select audio files" hint="Merge several recordings into one file, in the order shown." />
      {busy && <Alert tone="info">Decoding audio…</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {items.length > 0 && (
        <>
          <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl border border-sand-200 bg-white">
            {items.map((item, i) => (
              <li key={`${item.file.name}-${i}`} className="flex items-center gap-2 p-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-sand-100 text-xs font-semibold text-slate-600">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{item.file.name}</span>
                <span className="text-xs text-slate-500">{formatDuration(item.buffer.duration)}</span>
                <button onClick={() => move(i, -1)} aria-label="Move up" className="rounded p-1 text-slate-400 hover:bg-sand-100">↑</button>
                <button onClick={() => move(i, 1)} aria-label="Move down" className="rounded p-1 text-slate-400 hover:bg-sand-100">↓</button>
                <button onClick={() => setItems(items.filter((_, idx) => idx !== i))} aria-label={`Remove ${item.file.name}`} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Output format" htmlFor="aj-format">
              <select id="aj-format" value={format} onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')} className={inputClass}>
                <option value="mp3">MP3</option>
                <option value="wav">WAV</option>
              </select>
            </Field>
            <p className="self-end text-sm text-slate-600">Total length: <strong>{formatDuration(total)}</strong></p>
          </div>
          <ExportBar
            build={async () => {
              const merged = joinBuffers(items.map((i) => i.buffer))
              return format === 'mp3' ? encodeMp3(merged, 192) : encodeWav(merged)
            }}
            filename={`pak-tel-audio-joined.${format}`}
            disabled={items.length < 2}
          />
          {items.length < 2 && <Alert tone="info">Add at least two files to join.</Alert>}
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ effects */
export function AudioEffectTool({ mode }: { mode: 'speed' | 'volume' | 'mono' | 'fade' }) {
  const { audio, busy, error, load, reset } = useDecodedAudio()
  const [rate, setRate] = useState(1.25)
  const [gain, setGain] = useState(2)
  const [fade, setFade] = useState(2)
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3')

  if (!audio) {
    return (
      <div className="space-y-3">
        <FileDropzone accept={AUDIO_ACCEPT} onFiles={load} title="Select an audio file" hint="Processed with the Web Audio API on your device." />
        {busy && <Alert tone="info">Decoding audio…</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    )
  }

  const options =
    mode === 'speed'
      ? { rate }
      : mode === 'volume'
        ? { gain }
        : mode === 'mono'
          ? { mono: true }
          : { fadeIn: fade, fadeOut: fade }

  const newDuration = mode === 'speed' ? audio.buffer.duration / rate : audio.buffer.duration

  return (
    <div className="space-y-4">
      <AudioBar audio={audio} onReset={reset} />
      <div className="grid gap-4 sm:grid-cols-2">
        {mode === 'speed' && (
          <Field label={`Speed — ${rate.toFixed(2)}×`} htmlFor="fx-rate" hint="Changing speed also changes pitch, like a tape recorder. That is how the Web Audio API resamples without a pitch-shifting library.">
            <input id="fx-rate" type="range" min={0.5} max={2} step={0.05} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
        )}
        {mode === 'volume' && (
          <Field label={`Gain — ${gain.toFixed(1)}×`} htmlFor="fx-gain" hint="Values above about 3× will clip on loud material. The encoder clamps samples to avoid digital distortion.">
            <input id="fx-gain" type="range" min={0.1} max={6} step={0.1} value={gain} onChange={(e) => setGain(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
        )}
        {mode === 'fade' && (
          <Field label={`Fade length — ${fade.toFixed(1)} s`} htmlFor="fx-fade" hint="Applies the same fade-in and fade-out length at both ends.">
            <input id="fx-fade" type="range" min={0.2} max={10} step={0.1} value={fade} onChange={(e) => setFade(Number(e.target.value))} className="w-full accent-[var(--color-gold-600)]" />
          </Field>
        )}
        {mode === 'mono' && <p className="self-end text-sm text-slate-600">Left and right channels are averaged into a single mono channel.</p>}
        <Field label="Output format" htmlFor="fx-format">
          <select id="fx-format" value={format} onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')} className={inputClass}>
            <option value="mp3">MP3</option>
            <option value="wav">WAV</option>
          </select>
        </Field>
      </div>
      <p className="text-sm text-slate-600">New length: <strong>{formatDuration(newDuration)}</strong></p>
      <ExportBar
        build={async () => {
          const processed = await processBuffer(audio.buffer, options)
          return format === 'mp3' ? encodeMp3(processed, 192) : encodeWav(processed)
        }}
        filename={outputFileNameSafe(audio.file.name, format)}
      />
      {mode === 'volume' && <Alert tone="info">To make audio quieter or louder without distortion, prefer lowering the gain. Boosting above 3× can make a quiet recording sound harsh.</Alert>}
    </div>
  )
}

/* ------------------------------------------------------------------ recorder */
export function VoiceRecorderTool() {
  const [recording, setRecording] = useState(false)
  const [chunks, setChunks] = useState<Blob | null>(null)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3')
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const timer = useRef<number | null>(null)

  const start = async () => {
    setError(null)
    setChunks(null)
    setSeconds(0)
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.current = media
      const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : ''
      const rec = new MediaRecorder(media, mime ? { mimeType: mime } : undefined)
      const parts: Blob[] = []
      rec.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data)
      }
      rec.onstop = () => {
        setChunks(new Blob(parts, { type: mime || 'audio/webm' }))
        media.getTracks().forEach((t) => t.stop())
        stream.current = null
      }
      rec.start()
      recorder.current = rec
      setRecording(true)
      timer.current = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    } catch {
      setError('Microphone access was blocked. Allow microphone permission for this site in your browser, then try again.')
    }
  }

  const stop = () => {
    recorder.current?.stop()
    recorder.current = null
    setRecording(false)
    if (timer.current) {
      clearInterval(timer.current)
      timer.current = null
    }
  }

  const url = useMemo(() => (chunks ? URL.createObjectURL(chunks) : ''), [chunks])

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-sand-200 bg-white p-6 text-center">
        <p className="text-4xl font-extrabold tabular-nums text-ink-900">{formatDuration(seconds).replace(/\.\d{3}$/, '')}</p>
        <p className="mt-1 text-sm text-slate-500">{recording ? 'Recording…' : chunks ? 'Recording finished' : 'Ready to record'}</p>
        <div className="mt-4 flex justify-center gap-2">
          {!recording ? (
            <Button onClick={start}><Mic className="h-4 w-4" aria-hidden="true" /> Start recording</Button>
          ) : (
            <Button variant="secondary" onClick={stop}><Square className="h-4 w-4" aria-hidden="true" /> Stop</Button>
          )}
          {chunks && !recording && (
            <Button variant="ghost" onClick={() => { setChunks(null); setSeconds(0) }}>Discard</Button>
          )}
        </div>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {chunks && (
        <>
          <audio controls src={url} className="w-full" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Download format" htmlFor="rec-format">
              <select id="rec-format" value={format} onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')} className={inputClass}>
                <option value="mp3">MP3</option>
                <option value="wav">WAV</option>
              </select>
            </Field>
            <div className="flex items-end">
              <ExportBar
                build={async () => {
                  const buffer = await decodeAudioFile(chunks)
                  return format === 'mp3' ? encodeMp3(buffer, 192) : encodeWav(buffer)
                }}
                filename={`pak-tel-recording.${format}`}
              />
            </div>
          </div>
          <Button variant="secondary" onClick={() => downloadBlob(chunks, 'pak-tel-recording.webm')}>
            <Download className="h-4 w-4" aria-hidden="true" /> Save original recording (WebM)
          </Button>
        </>
      )}
      <Alert tone="info">
        The microphone stream is recorded in this tab with the MediaRecorder API. Nothing is uploaded — but check your browser’s permission indicator to confirm when the microphone is live.
      </Alert>
    </div>
  )
}
