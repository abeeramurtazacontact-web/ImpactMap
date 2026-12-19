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
            className="font-display text-2xl font-bold tracking-tight text-heading"
          >
            Upload History
          </h1>
          <p className="mt-1 text-sm text-body">
            Deleting an upload also removes all records, regions, and rejected
            rows from that upload.
          </p>
        </div>

        <Link
          to="/upload"
          className="btn btn-primary btn-sm"
        >
          <Upload className="h-3.5 w-3.5" />
          New upload
        </Link>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-sm text-coral"
        >
          {error}
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <p role="status" className="p-6 text-sm text-muted">
            Loading upload history…
          </p>
        ) : uploads.length === 0 ? (
          <div className="p-8 text-center text-sm text-body">
            No uploads yet.{' '}
            <Link
              to="/upload"
              className="font-semibold text-mint underline"
            >
              Upload your first CSV
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className="label-sm px-4 py-3">Filename</th>
                  <th className="label-sm px-4 py-3">Type</th>
                  <th className="label-sm px-4 py-3">Valid</th>
                  <th className="label-sm px-4 py-3">Rejected</th>
                  <th className="label-sm px-4 py-3">Total</th>
                  <th className="label-sm px-4 py-3">Uploaded</th>
                  <th className="label-sm px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {uploads.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-elevated"
                  >
                    <td className="px-4 py-3 font-semibold text-heading">
                      {item.filename}
                    </td>
                    <td className="px-4 py-3">
                      <span className="chip chip-neutral capitalize">
                        {item.kind}
                      </span>
                    </td>
                    <td className="font-mono-num px-4 py-3 font-semibold text-mint">
                      {item.valid_rows}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`chip font-mono-num ${
                          item.rejected_rows > 0 ? 'chip-danger' : 'chip-neutral'
                        }`}
                      >
                        {item.rejected_rows}
                      </span>
                    </td>
                    <td className="font-mono-num px-4 py-3 text-heading">
                      {item.total_rows}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}
                        className="btn btn-danger btn-sm"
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
