interface LogoMarkProps {
  showTagline?: boolean
  inverted?: boolean
  size?: 'sm' | 'md'
}

export function LogoMark({
  showTagline = false,
  inverted = false,
  size = 'md',
}: LogoMarkProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'
  const textColor = inverted ? 'text-[#FAF7F2]' : 'text-[#0F172A] dark:text-[#FAF7F2]'
  const subColor = inverted ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'

  return (
    <div className="flex items-start gap-3">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className={`${iconSize} shrink-0`}
      >
        <rect
          width="40"
          height="40"
          rx="11"
          fill={inverted ? '#1E293B' : '#0F172A'}
        />
        <path
          d="M20 6C13.925 6 9 10.925 9 17c0 7.7 9.48 15.84 10.35 16.57a1 1 0 0 0 1.3 0C21.52 32.84 31 24.7 31 17c0-6.075-4.925-11-11-11Z"
          stroke="#FAF7F2"
          strokeWidth="2.1"
        />
        <circle cx="20" cy="17" r="4" fill="#E0533C" />
      </svg>
      <div className="min-w-0">
        <span
          className={`font-display block text-lg font-bold tracking-tight ${textColor}`}
        >
          ImpactMap
        </span>
        {showTagline && (
          <p className={`mt-0.5 text-xs leading-snug ${subColor}`}>
            Know where your help reaches. Know how far to trust it.
          </p>
        )}
      </div>
    </div>
  )
}
