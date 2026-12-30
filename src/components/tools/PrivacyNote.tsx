import { ShieldCheck } from 'lucide-react'

export function PrivacyNote({ compact = false }: { compact?: boolean }) {
  return (
    <p
      className={`flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900 ${
        compact ? '' : 'mt-3'
      }`}
    >
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
      <span>
        <strong className="font-semibold">Your files never leave your device.</strong> They are processed directly in
        your browser and are not uploaded to Pak-Tel servers.
      </span>
    </p>
  )
}
