import { ShieldCheck } from 'lucide-react'

export function PrivacyNote({ compact = false }: { compact?: boolean }) {
  return (
    <p
      className={`flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 text-[0.82rem] text-emerald-900 ${
        compact ? '' : 'mt-4'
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
