import { useCallback, useRef, useState } from 'react'
import { Upload, FileWarning } from 'lucide-react'
import type { ReactNode } from 'react'

type Props = {
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
  title?: string
  hint?: string
  maxFiles?: number
  disabled?: boolean
  children?: ReactNode
}

export function FileDropzone({
  accept,
  multiple = false,
  onFiles,
  title = 'Select files',
  hint,
  maxFiles,
  disabled,
  children,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [rejected, setRejected] = useState<string | null>(null)

  const accepted = accept
    .split(',')
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)

  const matches = (file: File) => {
    if (!accepted.length) return true
    const name = file.name.toLowerCase()
    const type = file.type.toLowerCase()
    return accepted.some((pattern) => {
      if (pattern.startsWith('.')) return name.endsWith(pattern)
      if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1))
      return type === pattern
    })
  }

  const handle = useCallback(
    (list: FileList | null) => {
      if (!list || !list.length) return
      const files = Array.from(list)
      const good = files.filter(matches)
      const bad = files.filter((f) => !good.includes(f))
      setRejected(
        bad.length
          ? `${bad.length === 1 ? `"${bad[0].name}" is` : `${bad.length} files are`} not a supported type. Accepted: ${accept}`
          : null,
      )
      const limited = multiple ? (maxFiles ? good.slice(0, maxFiles) : good) : good.slice(0, 1)
      if (limited.length) onFiles(limited)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [accept, maxFiles, multiple, onFiles],
  )

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!disabled) handle(e.dataTransfer.files)
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/40'
        } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
      >
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-blue-600 shadow-sm ring-1 ring-slate-200">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="mt-3 font-semibold text-slate-900">{title}</span>
        <span className="mt-1 text-sm text-slate-500">
          Drag and drop {multiple ? 'files' : 'a file'} here, or click to browse
        </span>
        {hint && <span className="mt-2 text-xs text-slate-500">{hint}</span>}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            handle(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
      {rejected && (
        <p role="alert" className="mt-2 flex items-start gap-2 text-sm text-rose-700">
          <FileWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {rejected}
        </p>
      )}
      {children}
    </div>
  )
}
