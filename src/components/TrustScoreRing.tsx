import { Info } from 'lucide-react'
import { useState } from 'react'
import type { TrustScoreResult } from '../lib/analytics'

const RING_COLORS = {
  green: { stroke: '#059669', badge: 'text-emerald-700 dark:text-emerald-400' },
  amber: { stroke: '#d97706', badge: 'text-amber-700 dark:text-amber-400' },
  red: { stroke: '#dc2626', badge: 'text-red-700 dark:text-red-400' },
} as const

export function TrustScoreRing({ trustScore }: { trustScore: TrustScoreResult }) {
  const [open, setOpen] = useState(false)
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (trustScore.score / 100) * circumference
  const colors = RING_COLORS[trustScore.level]

  return (
    <div className="flex flex-col items-start sm:items-end">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="group flex items-center gap-4 rounded-2xl border border-[#e4ddd0] bg-white/80 p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/80"
      >
        <div className="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-slate-200 dark:text-slate-700"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={colors.stroke}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono-num text-2xl font-bold text-[#0f172a] dark:text-white">
              {trustScore.score}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              / 100
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Data Trust Score
            </span>
            <Info className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#e0533c]" />
          </div>
          <p className={`mt-1 text-sm font-bold capitalize ${colors.badge}`}>
            {trustScore.level === 'green'
              ? 'Solid confidence'
              : trustScore.level === 'amber'
                ? 'Use with care'
                : 'Weak evidence'}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Tap to see how this score is built
          </p>
        </div>
      </button>

      {open && (
        <div className="mt-2 max-w-sm rounded-xl border border-[#e4ddd0] bg-white p-3.5 text-xs leading-relaxed text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {trustScore.explanation}
        </div>
      )}
    </div>
  )
}
