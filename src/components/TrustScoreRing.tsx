import { Info } from 'lucide-react'
import { useState } from 'react'
import type { TrustScoreResult } from '../lib/analytics'

const RING_COLORS = {
  green: { stroke: '#5bb832', badge: 'text-[#5bb832]' },
  amber: { stroke: '#f5b83d', badge: 'text-[#a9790f]' },
  red: { stroke: '#ff6b5b', badge: 'text-[#ff6b5b]' },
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
              className="text-[#e5e9e0] dark:text-[#29431c]"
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
            <span className="font-mono-num text-2xl font-bold text-[#163300] dark:text-[#f2f7ec]">
              {trustScore.score}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#868685]">
              / 100
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5">
            <span className="label-sm uppercase tracking-widest">
              Data Trust Score
            </span>
            <Info className="h-3.5 w-3.5 text-[#868685] group-hover:text-[#163300]" strokeWidth={1.75} />
          </div>
          <p className={`mt-1 text-sm font-bold ${colors.badge}`}>
            {trustScore.level === 'green'
              ? 'Solid confidence'
              : trustScore.level === 'amber'
                ? 'Use with care'
                : 'Weak evidence'}
          </p>
          <p className="mt-0.5 text-xs text-[#868685]">
            Tap to see how this score is built
          </p>
        </div>
      </button>

      {open && (
        <div className="mt-2 max-w-sm rounded-2xl border border-[#e5e9e0] bg-white p-3.5 text-xs leading-relaxed text-[#454745] shadow-sm dark:border-[#29431c] dark:bg-[#16300d] dark:text-[#b8c9ae]">
          {trustScore.explanation}
        </div>
      )}
    </div>
  )
}
