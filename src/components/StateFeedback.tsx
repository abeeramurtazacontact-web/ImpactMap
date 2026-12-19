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
      <div className="skeleton h-44 rounded-2xl border border-line" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, idx) => (
          <div key={idx} className="skeleton rounded-2xl border border-line p-6">
            <div className="h-3 w-2/3 rounded bg-elevated" />
            <div className="mt-4 h-8 w-1/2 rounded bg-elevated" />
            <div className="mt-4 h-6 w-full rounded-full bg-elevated" />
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
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft ring-1 ring-inset ring-mint/30">
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className="h-9 w-9">
          <path
            d="M40 18c-8.284 0-15 6.716-15 15 0 10.5 13 21.5 14.3 22.6a1.1 1.1 0 0 0 1.4 0C42 54.5 55 43.5 55 33c0-8.284-6.716-15-15-15Z"
            stroke="#64F5C2"
            strokeWidth="3"
          />
          <circle cx="40" cy="33" r="5" fill="#64F5C2" />
        </svg>
      </div>

      <h2 className="font-display mt-4 text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-body">{description}</p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/upload" className="btn btn-secondary btn-sm">
          <Upload className="h-4 w-4" strokeWidth={1.75} />
          Upload CSV
        </Link>

        {onLoadDemo && (
          <button
            type="button"
            disabled={demoLoading}
            onClick={onLoadDemo}
            className="btn btn-primary btn-sm"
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
      className="rounded-2xl border border-coral/40 bg-coral/10 p-6"
    >
      <p className="text-sm font-bold text-heading">Unable to load data</p>
      <p className="mt-1 text-sm text-body">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="btn btn-secondary btn-sm mt-4"
      >
        <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
        Retry
      </button>
    </div>
  )
}
