import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react'
import Papa from 'papaparse'
import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { SAMPLE_RECORDS_CSV, SAMPLE_REGIONS_CSV } from '../data/sampleCsvs'
import {
  guessRecordColumnMapping,
  guessRegionColumnMapping,
  suggestFixForRecordRow,
  validateCsvFile,
  validateRecordRows,
  validateRegionRows,
  type DateFormat,
  type RecordColumnMapping,
  type RegionColumnMapping,
  type UploadKind,
} from '../lib/csvValidation'
import { supabase } from '../lib/supabase'

interface ParsedCsvState {
  filename: string
  headers: string[]
  rows: Array<{ rowNumber: number; raw: Record<string, string> }>
}

const BATCH_SIZE = 500
const DATE_FORMATS: DateFormat[] = ['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY']

const RECORD_FIELDS: Array<{
  key: keyof RecordColumnMapping
  label: string
  required: boolean
}> = [
  { key: 'region', label: 'Region', required: true },
  { key: 'service_date', label: 'Service date', required: true },
  { key: 'beneficiaries', label: 'Beneficiaries', required: true },
  { key: 'service_type', label: 'Service type (optional)', required: false },
  { key: 'cost', label: 'Cost (optional)', required: false },
]

const REGION_FIELDS: Array<{
  key: keyof RegionColumnMapping
  label: string
  required: boolean
}> = [
  { key: 'name', label: 'Region name', required: true },
  { key: 'lat', label: 'Latitude (optional)', required: false },
  { key: 'lng', label: 'Longitude (optional)', required: false },
  { key: 'population', label: 'Population (optional)', required: false },
  { key: 'population_source', label: 'Population source (optional)', required: false },
  { key: 'population_date', label: 'Population date (optional)', required: false },
]

export function UploadPage() {
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [kind, setKind] = useState<UploadKind>('records')
  const [dateFormat, setDateFormat] = useState<DateFormat>('YYYY-MM-DD')
  const [dragActive, setDragActive] = useState(false)
  const [parseError, setParseError] = useState<string | null>(null)

  const [parsed, setParsed] = useState<ParsedCsvState | null>(null)
  const [recordMapping, setRecordMapping] = useState<RecordColumnMapping>({
    region: '',
    service_date: '',
    beneficiaries: '',
    service_type: '',
    cost: '',
  })
  const [regionMapping, setRegionMapping] = useState<RegionColumnMapping>({
    name: '',
    lat: '',
    lng: '',
    population: '',
    population_source: '',
    population_date: '',
  })

  const [editedRows, setEditedRows] = useState<
    Record<number, Record<string, string>>
  >({})

  const [importing, setImporting] = useState(false)
  const [progressPct, setProgressPct] = useState(0)
  const [importError, setImportError] = useState<string | null>(null)
  const [importSuccess, setImportSuccess] = useState<string | null>(null)

  function loadCsvText(text: string, filename: string, targetKind: UploadKind) {
    setParseError(null)
    setImportError(null)
    setImportSuccess(null)
    setEditedRows({})

    const result = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.trim(),
    })

    if (result.errors.length > 0 && result.data.length === 0) {
      setParseError(`Could not parse CSV: ${result.errors[0].message}`)
      return
    }

    const headers = (result.meta.fields ?? []).filter((h) => h.length > 0)
    if (headers.length === 0 || result.data.length === 0) {
      setParseError('CSV must include a header row and at least one data row.')
      return
    }

    const rows = result.data.map((raw, index) => {
      const normalizedRaw: Record<string, string> = {}
      for (const h of headers) {
        normalizedRaw[h] = raw[h] ?? ''
      }
      return { rowNumber: index + 1, raw: normalizedRaw }
    })

    setParsed({ filename, headers, rows })

    if (targetKind === 'records') {
      setRecordMapping(guessRecordColumnMapping(headers))
    } else {
      setRegionMapping(guessRegionColumnMapping(headers))
    }
  }

  function handleFile(file: File) {
    const fileError = validateCsvFile(file)
    if (fileError) {
      setParseError(fileError)
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      loadCsvText(text, file.name, kind)
    }
    reader.onerror = () => {
      setParseError('Failed to read the selected file.')
    }
    reader.readAsText(file)
  }

  function handleTabChange(nextKind: UploadKind) {
    setKind(nextKind)
    setParsed(null)
    setParseError(null)
    setImportError(null)
    setImportSuccess(null)
    setEditedRows({})
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  function handleFileInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) handleFile(file)
  }

  function handleLoadSample() {
    setDateFormat('YYYY-MM-DD')
    if (kind === 'records') {
      loadCsvText(SAMPLE_RECORDS_CSV, 'sample_program_records.csv', 'records')
    } else {
      loadCsvText(SAMPLE_REGIONS_CSV, 'sample_regions.csv', 'regions')
    }
  }

  const validation = useMemo(() => {
    if (!parsed) return null
    if (kind === 'records') {
      return validateRecordRows(parsed.rows, recordMapping, dateFormat)
    }
    return validateRegionRows(parsed.rows, regionMapping, dateFormat)
  }, [parsed, kind, recordMapping, regionMapping, dateFormat])

  const missingRequiredMapping = useMemo(() => {
    if (kind === 'records') {
      return (
        !recordMapping.region ||
        !recordMapping.service_date ||
        !recordMapping.beneficiaries
      )
    }
    return !regionMapping.name
  }, [kind, recordMapping, regionMapping])

  function handleEditRejectedCell(
    rowNumber: number,
    header: string,
    value: string,
    originalRaw: Record<string, string>
  ) {
    setEditedRows((prev) => ({
      ...prev,
      [rowNumber]: {
        ...(prev[rowNumber] ?? originalRaw),
        [header]: value,
      },
    }))
  }

  function handleApplySuggestedFix(
    rowNumber: number,
    header: string,
    suggestedValue: string
  ) {
    setParsed((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        rows: prev.rows.map((row) =>
          row.rowNumber === rowNumber
            ? { ...row, raw: { ...row.raw, [header]: suggestedValue } }
            : row
        ),
      }
    })
    setEditedRows((prev) => {
      const next = { ...prev }
      delete next[rowNumber]
      return next
    })
  }

  function handleRevalidate() {
    if (!parsed || Object.keys(editedRows).length === 0) return
    setParsed((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        rows: prev.rows.map((row) =>
          editedRows[row.rowNumber]
            ? { ...row, raw: editedRows[row.rowNumber] }
            : row
        ),
      }
    })
    setEditedRows({})
  }

  function handleDownloadRejected() {
    if (!validation || validation.rejected.length === 0 || !parsed) return
    const exportRows = validation.rejected.map((item) => ({
      row_number: item.rowNumber,
      ...item.raw,
      reason: item.reason,
    }))
    const csv = Papa.unparse(exportRows)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `rejected_${parsed.filename}`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  async function handleImport() {
    if (!parsed || !validation || !user || missingRequiredMapping) return
    if (validation.valid.length === 0 && validation.rejected.length === 0) return

    setImporting(true)
    setImportError(null)
    setImportSuccess(null)
    setProgressPct(0)

    let createdUploadId: string | null = null

    try {
      const { data: uploadData, error: uploadError } = await supabase
        .from('uploads')
        .insert({
          filename: parsed.filename,
          kind,
          total_rows: validation.totalRows,
          valid_rows: validation.valid.length,
          rejected_rows: validation.rejected.length,
        })
        .select('id')
        .single()

      if (uploadError || !uploadData) {
        throw new Error(uploadError?.message ?? 'Failed to create upload record.')
      }

      createdUploadId = uploadData.id

      const validChunks = Math.ceil(validation.valid.length / BATCH_SIZE)
      const rejectedChunks = Math.ceil(validation.rejected.length / BATCH_SIZE)
      const totalSteps = Math.max(1, validChunks + rejectedChunks)
      let completedSteps = 0

      if (kind === 'records') {
        const validRows = (
          validation as ReturnType<typeof validateRecordRows>
        ).valid.map((r) => ({
          upload_id: createdUploadId!,
          region: r.region,
          service_date: r.service_date,
          beneficiaries: r.beneficiaries,
          service_type: r.service_type,
          cost: r.cost,
        }))

        for (let i = 0; i < validRows.length; i += BATCH_SIZE) {
          const chunk = validRows.slice(i, i + BATCH_SIZE)
          const { error } = await supabase.from('records').insert(chunk)
          if (error) {
            throw new Error(`Records batch failed: ${error.message}`)
          }
          completedSteps++
          setProgressPct(Math.round((completedSteps / totalSteps) * 100))
        }
      } else {
        const validRegions = (
          validation as ReturnType<typeof validateRegionRows>
        ).valid.map((r) => ({
          user_id: user.id,
          upload_id: createdUploadId!,
          name: r.name,
          lat: r.lat,
          lng: r.lng,
          population: r.population,
          population_source: r.population_source,
          population_date: r.population_date,
        }))

        for (let i = 0; i < validRegions.length; i += BATCH_SIZE) {
          const chunk = validRegions.slice(i, i + BATCH_SIZE)
          const { error } = await supabase
            .from('regions')
            .upsert(chunk, { onConflict: 'user_id,name' })
          if (error) {
            throw new Error(`Regions batch failed: ${error.message}`)
          }
          completedSteps++
          setProgressPct(Math.round((completedSteps / totalSteps) * 100))
        }
      }

      const rejectedPayloads = validation.rejected.map((item) => ({
        upload_id: createdUploadId!,
        row_number: item.rowNumber,
        raw: item.raw,
        reason: item.reason,
      }))

      for (let i = 0; i < rejectedPayloads.length; i += BATCH_SIZE) {
        const chunk = rejectedPayloads.slice(i, i + BATCH_SIZE)
        const { error } = await supabase.from('rejected_rows').insert(chunk)
        if (error) {
          throw new Error(`Rejected rows batch failed: ${error.message}`)
        }
        completedSteps++
        setProgressPct(Math.round((completedSteps / totalSteps) * 100))
      }

      setProgressPct(100)
      setImportSuccess(
        `Imported ${validation.valid.length} valid rows and logged ${validation.rejected.length} rejected rows from ${parsed.filename}.`
      )
    } catch (err) {
      if (createdUploadId) {
        await supabase.from('uploads').delete().eq('id', createdUploadId)
      }
      setImportError(
        err instanceof Error
          ? `${err.message} Changes were rolled back.`
          : 'Import failed. Changes were rolled back.'
      )
    } finally {
      setImporting(false)
    }
  }

  const healthPct =
    validation && validation.totalRows > 0
      ? Math.round((validation.valid.length / validation.totalRows) * 100)
      : 0

  return (
    <section aria-labelledby="upload-heading" className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            id="upload-heading"
            className="font-display text-2xl font-bold tracking-tight text-heading"
          >
            Upload CSV Data
          </h1>
          <p className="mt-1 text-sm text-body">
            Check your rows before importing. Bad rows are set aside with clear
            reasons and one-click fixes.
          </p>
        </div>

        <Link
          to="/uploads"
          className="btn btn-secondary btn-sm"
        >
          View upload history
        </Link>
      </header>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Upload type"
        className="inline-flex rounded-xl border border-line bg-card p-1 shadow-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={kind === 'records'}
          onClick={() => handleTabChange('records')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            kind === 'records'
              ? 'border border-mint/40 bg-accent-soft text-accent'
              : 'border border-transparent text-body hover:bg-elevated hover:text-heading'
          }`}
        >
          Program records
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={kind === 'regions'}
          onClick={() => handleTabChange('regions')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            kind === 'regions'
              ? 'border border-mint/40 bg-accent-soft text-accent'
              : 'border border-transparent text-body hover:bg-elevated hover:text-heading'
          }`}
        >
          Regions
        </button>
      </div>

      {/* Dropzone */}
      <div className="card p-6">
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragActive(true)
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            dragActive
              ? 'border-mint bg-accent-soft'
              : 'border-line bg-subtle'
          }`}
        >
          <FileSpreadsheet className="h-9 w-9 text-mint" />
          <p className="mt-3 text-sm font-semibold text-heading">
            Drag and drop a .csv file here (max 5 MB)
          </p>
          <p className="mt-1 text-xs text-muted">
            {kind === 'records'
              ? 'Required: region, service_date, beneficiaries. Optional: service_type, cost.'
              : 'Required: name. Optional: lat, lng, population, population_source, population_date.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <label className="btn btn-primary">
              <Upload className="h-3.5 w-3.5" />
              Choose CSV file
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileInputChange}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={handleLoadSample}
              className="btn btn-secondary"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Load sample messy data
            </button>
          </div>
        </div>

        {parseError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-coral/50 bg-coral/10 px-4 py-3 text-sm text-coral"
          >
            {parseError}
          </div>
        )}
      </div>

      {/* Column Mapping + Preview */}
      {parsed && (
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  Column mapping &amp; date format ({parsed.filename})
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Previewing first {Math.min(5, parsed.rows.length)} of{' '}
                  {parsed.rows.length} rows.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="date-format-select"
                  className="text-xs font-medium text-body"
                >
                  Date format
                </label>
                <select
                  id="date-format-select"
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value as DateFormat)}
                  className="field w-auto text-xs"
                >
                  {DATE_FORMATS.map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {fmt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Mapping Dropdowns */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {kind === 'records'
                ? RECORD_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label
                        htmlFor={`map-${field.key}`}
                        className="block text-xs font-medium text-body"
                      >
                        {field.label}
                        {field.required && (
                          <span className="ml-1 text-coral">*</span>
                        )}
                      </label>
                      <select
                        id={`map-${field.key}`}
                        value={recordMapping[field.key]}
                        onChange={(e) =>
                          setRecordMapping((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="mt-1 field text-xs"
                      >
                        <option value="">— Not mapped —</option>
                        {parsed.headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                : REGION_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label
                        htmlFor={`map-${field.key}`}
                        className="block text-xs font-medium text-body"
                      >
                        {field.label}
                        {field.required && (
                          <span className="ml-1 text-coral">*</span>
                        )}
                      </label>
                      <select
                        id={`map-${field.key}`}
                        value={regionMapping[field.key]}
                        onChange={(e) =>
                          setRegionMapping((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="mt-1 field text-xs"
                      >
                        <option value="">— Not mapped —</option>
                        {parsed.headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
            </div>

            {/* First 5 Rows Preview */}
            <div className="mt-5 overflow-x-auto rounded-xl border border-line">
              <table className="min-w-full divide-y divide-line text-left text-xs">
                <thead className="bg-subtle text-muted">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Row</th>
                    {parsed.headers.map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {parsed.rows.slice(0, 5).map((row) => (
                    <tr key={row.rowNumber}>
                      <td className="font-mono-num px-3 py-2 font-medium text-muted">
                        {row.rowNumber}
                      </td>
                      {parsed.headers.map((h) => (
                        <td
                          key={h}
                          className="px-3 py-2 text-body"
                        >
                          {row.raw[h] || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data Health Bar + Import Action */}
          {validation && (
            <div className="card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-bold text-heading">
                    {validation.valid.length} valid, {validation.rejected.length}{' '}
                    rejected of {validation.totalRows}
                  </p>
                  {validation.duplicateRowNumbers.length > 0 && (
                    <p className="chip chip-amber mt-1.5">
                      Likely duplicate rows flagged:{' '}
                      {validation.duplicateRowNumbers.slice(0, 10).join(', ')}
                      {validation.duplicateRowNumbers.length > 10
                        ? ` (+${validation.duplicateRowNumbers.length - 10} more)`
                        : ''}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={
                    importing ||
                    missingRequiredMapping ||
                    (validation.valid.length === 0 &&
                      validation.rejected.length === 0)
                  }
                  onClick={handleImport}
                  className="btn btn-primary"
                >
                  {importing
                    ? `Importing… ${progressPct}%`
                    : `Import ${validation.valid.length} valid rows`}
                </button>
              </div>

              {/* Animated Data Health Bar */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-body">
                    Data health
                  </span>
                  <span className="font-mono-num font-bold text-heading">
                    {healthPct}% ready
                  </span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-elevated">
                  <div
                    className="h-full bg-mint transition-all duration-500"
                    style={{ width: `${healthPct}%` }}
                  />
                </div>
              </div>

              {missingRequiredMapping && (
                <p role="alert" className="mt-3 text-xs font-medium text-coral">
                  Please map all required fields (*) before importing.
                </p>
              )}

              {importing && (
                <div className="mt-4">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-elevated">
                    <div
                      className="h-full bg-mint transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {importError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-coral/50 bg-coral/10 px-4 py-3 text-sm text-coral"
                >
                  {importError}
                </div>
              )}

              {importSuccess && (
                <div
                  role="status"
                  className="animate-enter mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-mint/40 bg-accent-soft px-4 py-3.5 text-sm text-heading"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-mint" />
                    <span className="font-medium">{importSuccess}</span>
                  </div>
                  <div className="flex gap-3 text-xs font-semibold">
                    <Link to="/dashboard" className="underline">
                      Open Dashboard
                    </Link>
                    <Link to="/map" className="underline">
                      Open Map
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Friendly Rejected Rows Cards */}
          {validation && validation.rejected.length > 0 && (
            <div className="card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-heading">
                    Rows needing attention ({validation.rejected.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    Fix values directly or use a one-click suggested fix, then
                    click Revalidate.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {Object.keys(editedRows).length > 0 && (
                    <span className="text-xs font-semibold text-amber">
                      Unsaved edits — click Revalidate
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleRevalidate}
                    disabled={Object.keys(editedRows).length === 0}
                    className="btn btn-secondary btn-sm"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Revalidate
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadRejected}
                    className="btn btn-ghost btn-sm"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download rejected rows as CSV
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3">
                {validation.rejected.map((item) => {
                  const currentValues = editedRows[item.rowNumber] ?? item.raw
                  const suggestion =
                    kind === 'records'
                      ? suggestFixForRecordRow(
                          currentValues,
                          recordMapping,
                          dateFormat
                        )
                      : null

                  return (
                    <div
                      key={item.rowNumber}
                      className="rounded-xl border border-coral/40 bg-coral/5 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-coral">
                          {item.reason}
                        </p>
                        {suggestion && (
                          <button
                            type="button"
                            onClick={() =>
                              handleApplySuggestedFix(
                                item.rowNumber,
                                suggestion.header,
                                suggestion.suggestedValue
                              )
                            }
                            className="btn btn-mint-ghost btn-sm"
                          >
                            <Wand2 className="h-3 w-3" />
                            Suggested fix: {suggestion.label}
                          </button>
                        )}
                      </div>

                      <div className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        {parsed.headers.map((h) => (
                          <div key={h}>
                            <label
                              htmlFor={`rej-${item.rowNumber}-${h}`}
                              className="block text-[11px] font-medium text-muted"
                            >
                              {h}
                            </label>
                            <input
                              id={`rej-${item.rowNumber}-${h}`}
                              type="text"
                              value={currentValues[h] ?? ''}
                              onChange={(e) =>
                                handleEditRejectedCell(
                                  item.rowNumber,
                                  h,
                                  e.target.value,
                                  item.raw
                                )
                              }
                              className="mt-1 field text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
