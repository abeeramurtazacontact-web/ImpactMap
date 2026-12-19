import { Info } from 'lucide-react'
import { useState } from 'react'
import type { TrustScoreResult } from '../lib/analytics'

const RING_COLORS = {
  green: { stroke: '#64F5C2', badge: 'text-accent' },
  amber: { stroke: '#F5B83D', badge: 'text-[#e0a52f]' },
  red: { stroke: '#FF7A6B', badge: 'text-[#ff9d90]' },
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
        className="card card-hover flex items-center gap-4 p-4 text-left"
      >
        <div className="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="9"
              className="text-line"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={colors.stroke}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono-num text-2xl font-bold text-heading">
              {trustScore.score}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              / 100
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5">
            <span className="label-sm">Data Trust Score</span>
            <Info className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
          </div>
          <p className={`mt-1 text-sm font-bold ${colors.badge}`}>
            {trustScore.level === 'green'
              ? 'Solid confidence'
              : trustScore.level === 'amber'
                ? 'Use with care'
                : 'Weak evidence'}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Tap to see how this score is built
          </p>
        </div>
      </button>

      {open && (
        <div className="mt-2 max-w-sm rounded-2xl border border-line bg-card p-3.5 text-xs leading-relaxed text-body shadow-sm">
          {trustScore.explanation}
        </div>
      )}
    </div>
  )
}
