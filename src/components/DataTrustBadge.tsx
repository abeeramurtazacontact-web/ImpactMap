import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { useState } from 'react'
import type { DataTrustInfo } from '../lib/analytics'

const LEVEL_STYLES: Record<
  DataTrustInfo['level'],
  { pill: string; panel: string }
> = {
  green: {
    pill: 'border-[#9fe870] bg-[#e2f6d5] text-[#163300] hover:bg-[#cfe8b8]',
    panel:
      'border-[#9fe870] bg-[#e2f6d5]/70 text-[#163300]',
  },
  amber: {
    pill: 'border-[#f5b83d] bg-[#f5b83d]/15 text-[#7a5607] hover:bg-[#f5b83d]/25',
    panel:
      'border-[#f5b83d] bg-[#f5b83d]/10 text-[#7a5607]',
  },
  red: {
    pill: 'border-[#ff6b5b] bg-[#ff6b5b]/10 text-[#a03528] hover:bg-[#ff6b5b]/20',
    panel:
      'border-[#ff6b5b] bg-[#ff6b5b]/10 text-[#a03528]',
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
