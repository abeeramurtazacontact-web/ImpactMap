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
      <div className="h-44 animate-pulse rounded-2xl border border-[#e4ddd0] bg-white dark:border-slate-800 dark:bg-slate-900" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-2xl border border-[#e4ddd0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-3 w-2/3 rounded bg-[#f1ebe1] dark:bg-slate-800" />
            <div className="mt-4 h-8 w-1/2 rounded bg-[#f1ebe1] dark:bg-slate-800" />
            <div className="mt-4 h-6 w-full rounded-full bg-[#f1ebe1] dark:bg-slate-800" />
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
    <div className="rounded-2xl border border-[#e4ddd0] bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <svg
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-16 w-16"
      >
        <circle cx="40" cy="40" r="36" fill="#FAF7F2" className="dark:fill-slate-800" />
        <path
          d="M40 18c-8.284 0-15 6.716-15 15 0 10.5 13 21.5 14.3 22.6a1.1 1.1 0 0 0 1.4 0C42 54.5 55 43.5 55 33c0-8.284-6.716-15-15-15Z"
          stroke="#0F172A"
          strokeWidth="2.5"
          className="dark:stroke-slate-200"
        />
        <circle cx="40" cy="33" r="5" fill="#E0533C" />
      </svg>

      <h2 className="font-display mt-4 text-xl font-bold text-[#0f172a] dark:text-white">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        {description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0f172a] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-[#e0533c] dark:hover:bg-[#c6412b]"
        >
          <Upload className="h-4 w-4" />
          Upload CSV
        </Link>

        {onLoadDemo && (
          <button
            type="button"
            disabled={demoLoading}
            onClick={onLoadDemo}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e0533c]/40 bg-[#e0533c]/10 px-5 py-2.5 text-sm font-semibold text-[#b83723] transition-colors hover:bg-[#e0533c]/15 disabled:opacity-60 dark:text-[#ff8a75]"
          >
            <Sparkles className="h-4 w-4" />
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
      className="rounded-2xl border border-red-300 bg-red-50 p-6 text-red-950 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
    >
      <p className="text-sm font-bold">Unable to load data</p>
      <p className="mt-1 text-sm">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-800"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Retry
      </button>
    </div>
  )
}
