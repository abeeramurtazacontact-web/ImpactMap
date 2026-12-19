import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { useState } from 'react'
import type { DataTrustInfo } from '../lib/analytics'

const LEVEL_STYLES: Record<
  DataTrustInfo['level'],
  { pill: string; panel: string }
> = {
  green: {
    pill: 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
    panel:
      'border-emerald-200 bg-emerald-50/80 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200',
  },
  amber: {
    pill: 'border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
    panel:
      'border-amber-200 bg-amber-50/80 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
  },
  red: {
    pill: 'border-red-300 bg-red-50 text-red-950 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200',
    panel:
      'border-red-200 bg-red-50/80 text-red-950 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200',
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
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{trust.label}</span>
      </button>

      {open && (
        <div
          className={`mt-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${styles.panel}`}
        >
          {trust.explanation}
        </div>
      )}
    </div>
  )
}
