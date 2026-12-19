import { RefreshCw, Sparkles, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'

export function LoadingSkeleton({ cards = 5 }: { cards?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading data"
      className="space-y-6"
    >
      <div className="skeleton h-44 rounded-2xl border border-[#e5e9e0] dark:border-[#29431c]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, idx) => (
          <div
            key={idx}
            className="skeleton rounded-2xl border border-[#e5e9e0] p-6 dark:border-[#29431c]"
          >
            <div className="h-3 w-2/3 rounded bg-white/60 dark:bg-black/20" />
            <div className="mt-4 h-8 w-1/2 rounded bg-white/60 dark:bg-black/20" />
            <div className="mt-4 h-6 w-full rounded-full bg-white/60 dark:bg-black/20" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function EmptyDataState({
  title = 'Upload your first CSV to begin',
  description = 'Once you import program records or region metadata, your impact numbers, trends, and coverage map will appear here.',
  onLoadDemo,
  demoLoading = false,
}: {
  title?: string
  description?: string
  onLoadDemo?: () => void
  demoLoading?: boolean
}) {
  return (
    <div className="card p-10 text-center">
      <svg
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-16 w-16"
      >
        <circle cx="40" cy="40" r="36" fill="#E2F6D5" />
        <path
          d="M40 18c-8.284 0-15 6.716-15 15 0 10.5 13 21.5 14.3 22.6a1.1 1.1 0 0 0 1.4 0C42 54.5 55 43.5 55 33c0-8.284-6.716-15-15-15Z"
          stroke="#163300"
          strokeWidth="2.5"
        />
        <circle cx="40" cy="33" r="5" fill="#163300" />
      </svg>

      <h2 className="font-display mt-4 text-xl font-bold text-[#163300] dark:text-[#f2f7ec]">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#454745] dark:text-[#b8c9ae]">
        {description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/upload"
          className="btn-pill btn-secondary btn-sm"
        >
          <Upload className="h-4 w-4" strokeWidth={1.75} />
          Upload CSV
        </Link>

        {onLoadDemo && (
          <button
            type="button"
            disabled={demoLoading}
            onClick={onLoadDemo}
            className="btn-pill btn-primary btn-sm"
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
            {demoLoading ? 'Loading demo data…' : 'Load sample demo data'}
          </button>
        )}
      </div>
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#ff6b5b] bg-[#ff6b5b]/10 p-6 text-[#163300]"
    >
      <p className="text-sm font-bold">Unable to load data</p>
      <p className="mt-1 text-sm">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#163300] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e4200]"
      >
        <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
        Retry
      </button>
    </div>
  )
}
