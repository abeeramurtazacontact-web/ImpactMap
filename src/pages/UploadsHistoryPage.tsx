import { Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

interface UploadRow {
  id: string
  filename: string
  kind: 'records' | 'regions'
  total_rows: number
  valid_rows: number
  rejected_rows: number
  created_at: string
}

export function UploadsHistoryPage() {
  const [uploads, setUploads] = useState<UploadRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchUploads = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('uploads')
      .select('id, filename, kind, total_rows, valid_rows, rejected_rows, created_at')
      .order('created_at', { ascending: false })

    setLoading(false)
    if (fetchError) {
      setError(fetchError.message)
      return
    }

    setUploads((data ?? []) as UploadRow[])
  }, [])

  useEffect(() => {
    void fetchUploads()
  }, [fetchUploads])

  async function handleDelete(id: string) {
    setDeletingId(id)
    setError(null)

    const { error: deleteError } = await supabase
      .from('uploads')
      .delete()
      .eq('id', id)

    setDeletingId(null)
    if (deleteError) {
      setError(`Could not delete upload: ${deleteError.message}`)
      return
    }

    setUploads((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <section aria-labelledby="uploads-heading" className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            id="uploads-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
          >
            Upload History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Deleting an upload also removes all records, regions, and rejected
            rows from that upload.
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0f172a] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-[#e0533c] dark:hover:bg-[#c6412b]"
        >
          <Upload className="h-3.5 w-3.5" />
          New upload
        </Link>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
        >
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[#e4ddd0] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <p role="status" className="p-6 text-sm text-slate-500 dark:text-slate-400">
            Loading upload history…
          </p>
        ) : uploads.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No uploads yet.{' '}
            <Link
              to="/upload"
              className="font-semibold text-[#e0533c] underline"
            >
              Upload your first CSV
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#e4ddd0] text-left text-sm dark:divide-slate-800">
              <thead className="bg-[#faf7f2] text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Filename</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Valid</th>
                  <th className="px-4 py-3 font-semibold">Rejected</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Uploaded</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4ddd0] dark:divide-slate-800">
                {uploads.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-semibold text-[#0f172a] dark:text-white">
                      {item.filename}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-400">
                      {item.kind}
                    </td>
                    <td className="font-mono-num px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                      {item.valid_rows}
                    </td>
                    <td className="font-mono-num px-4 py-3 font-semibold text-amber-700 dark:text-amber-400">
                      {item.rejected_rows}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-slate-700 dark:text-slate-300">
                      {item.total_rows}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-900 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {deletingId === item.id ? 'Deleting…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
