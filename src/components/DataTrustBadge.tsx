import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { useState } from 'react'
import type { DataTrustInfo } from '../lib/analytics'

const LEVEL_STYLES: Record<
  DataTrustInfo['level'],
  { pill: string; panel: string }
> = {
  green: {
    pill: 'border-mint/40 bg-accent-soft text-accent hover:bg-mint/20',
    panel: 'border-mint/40 bg-accent-soft text-accent',
  },
  amber: {
    pill: 'border-amber/50 bg-amber/10 text-[#e0a52f] hover:bg-amber/20',
    panel: 'border-amber/40 bg-amber/10 text-[#e0a52f]',
  },
  red: {
    pill: 'border-coral/50 bg-coral/10 text-[#ff9d90] hover:bg-coral/20',
    panel: 'border-coral/40 bg-coral/10 text-[#ff9d90]',
  },
}

export function DataTrustBadge({ trust }: { trust: DataTrustInfo }) {
  const [open, setOpen] = useState(false)
  const styles = LEVEL_STYLES[trust.level]

  const Icon =
    trust.level === 'green'
      ? ShieldCheck
      : trust.level === 'amber'
        ? ShieldAlert
        : ShieldQuestion

  return (
    <div className="mt-4">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-left text-[11px] font-semibold transition-colors ${styles.pill}`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
        <span className="truncate">{trust.label}</span>
      </button>

      {open && (
        <div
          className={`mt-2 rounded-2xl border px-3 py-2 text-xs leading-relaxed ${styles.panel}`}
        >
          {trust.explanation}
        </div>
      )}
    </div>
  )
}
