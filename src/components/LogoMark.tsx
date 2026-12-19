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
  const textColor = inverted ? 'text-white' : 'text-[#163300] dark:text-[#f2f7ec]'
  const subColor = inverted ? 'text-white/70' : 'text-[#868685] dark:text-[#8fa383]'

  return (
    <div className="flex items-start gap-3">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className={`${iconSize} shrink-0`}
      >
        <rect width="40" height="40" rx="11" fill="#9FE870" />
        <path
          d="M20 6C13.925 6 9 10.925 9 17c0 7.7 9.48 15.84 10.35 16.57a1 1 0 0 0 1.3 0C21.52 32.84 31 24.7 31 17c0-6.075-4.925-11-11-11Z"
          fill="#163300"
        />
        <circle cx="20" cy="17" r="5" fill="#9FE870" />
        <circle cx="20" cy="17" r="2.2" fill="#163300" />
      </svg>
      <div className="min-w-0">
        <span
          className={`hero-display block text-xl leading-none ${textColor}`}
        >
          impactmap
        </span>
        {showTagline && (
          <p className={`mt-1 text-xs leading-snug ${subColor}`}>
            Know where your help reaches. Know how far to trust it.
          </p>
        )}
      </div>
    </div>
  )
}
