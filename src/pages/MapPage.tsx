import { AlertCircle, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import {
  EmptyDataState,
  ErrorState,
  LoadingSkeleton,
} from '../components/StateFeedback'
import {
  buildCoverageScale,
  COVERAGE_COLORS,
  formatShortDate,
  getCoverageColor,
  NO_DATA_COLOR,
  type RegionCoverageRow,
} from '../lib/analytics'
import { supabase } from '../lib/supabase'

function getMarkerRadius(
  population: number | null,
  maxPop: number
): number {
  if (population === null || population <= 0 || maxPop <= 0) return 9
  const ratio = Math.sqrt(population / maxPop)
  return Math.round(8 + ratio * 14)
}

export function MapPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<RegionCoverageRow[]>([])
  const [showNoData, setShowNoData] = useState(true)
  const [selectedRegion, setSelectedRegion] =
    useState<RegionCoverageRow | null>(null)

  const loadCoverage = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('region_coverage')
      .select('*')

    setLoading(false)
    if (fetchError) {
      setError(fetchError.message)
      return
    }
    setRows((data as RegionCoverageRow[]) ?? [])
  }, [])

  useEffect(() => {
    void loadCoverage()
  }, [loadCoverage])

  const scale = useMemo(() => buildCoverageScale(rows), [rows])

  const visibleRows = useMemo(() => {
    if (showNoData) return rows
    return rows.filter((r) => r.served_per_1000 !== null && r.record_count > 0)
  }, [rows, showNoData])

  const mappableRows = useMemo(
    () => visibleRows.filter((r) => r.lat !== null && r.lng !== null),
    [visibleRows]
  )

  const maxPop = useMemo(
    () =>
      rows.reduce(
        (m, r) => (r.population !== null && r.population > m ? r.population : m),
        0
      ),
    [rows]
  )

  const mapCenter = useMemo<[number, number]>(() => {
    if (mappableRows.length === 0) return [0, 20]
    const avgLat =
      mappableRows.reduce((acc, r) => acc + Number(r.lat), 0) /
      mappableRows.length
    const avgLng =
      mappableRows.reduce((acc, r) => acc + Number(r.lng), 0) /
      mappableRows.length
    return [avgLat, avgLng]
  }, [mappableRows])

  if (loading) {
    return (
      <section aria-labelledby="map-heading" className="space-y-6">
        <h1
          id="map-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
        >
          Coverage Map
        </h1>
        <LoadingSkeleton cards={3} />
      </section>
    )
  }

  if (error) {
    return (
      <section aria-labelledby="map-heading" className="space-y-6">
        <h1
          id="map-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
        >
          Coverage Map
        </h1>
        <ErrorState message={error} onRetry={loadCoverage} />
      </section>
    )
  }

  if (rows.length === 0) {
    return (
      <section aria-labelledby="map-heading" className="space-y-6">
        <h1
          id="map-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
        >
          Coverage Map
        </h1>
        <EmptyDataState />
      </section>
    )
  }

  return (
    <section aria-labelledby="map-heading" className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            id="map-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
          >
            Coverage Map
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Circle size reflects population; color reflects services per 1,000
            people. Click any region for details.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e4ddd0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f172a] shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <input
            type="checkbox"
            checked={showNoData}
            onChange={(e) => setShowNoData(e.target.checked)}
            className="h-4 w-4 accent-[#e0533c]"
          />
          Show regions with no data
        </label>
      </header>

      {/* Dark Map + Optional Side Panel */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div
          className={`rounded-2xl border border-[#e4ddd0] bg-[#0f172a] p-4 shadow-md dark:border-slate-800 ${
            selectedRegion ? 'lg:col-span-8' : 'lg:col-span-12'
          }`}
        >
          {mappableRows.length === 0 && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-amber-400/40 bg-amber-950/60 px-3.5 py-2.5 text-xs font-medium text-amber-200"
            >
              None of your regions have map coordinates (latitude and longitude)
              yet. Upload a Regions CSV on the Upload page to see them on the
              map—your regions are still listed in the table below.
            </div>
          )}

          <div className="relative h-[440px] w-full overflow-hidden rounded-xl border border-slate-800">
            <MapContainer
              center={mapCenter}
              zoom={mappableRows.length > 0 ? 11 : 2}
              className="h-full w-full bg-[#0b1120]"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              {mappableRows.map((row) => {
                const color = getCoverageColor(row, scale)
                const hasData =
                  row.served_per_1000 !== null && row.record_count > 0
                const radius = getMarkerRadius(row.population, maxPop)
                const isUnderserved = hasData && color === COVERAGE_COLORS[0]

                return (
                  <CircleMarker
                    key={row.region}
                    center={[Number(row.lat), Number(row.lng)]}
                    radius={radius}
                    eventHandlers={{
                      click: () => setSelectedRegion(row),
                    }}
                    pathOptions={{
                      color: hasData ? '#ffffff' : '#cbd5e1',
                      weight: isUnderserved ? 2.5 : 1.5,
                      dashArray: hasData ? undefined : '4 3',
                      fillColor: color,
                      fillOpacity: hasData ? 0.88 : 0.65,
                      className: isUnderserved
                        ? 'leaflet-underserved-pulse'
                        : undefined,
                    }}
                  >
                    <Popup>
                      <div className="space-y-1 text-xs text-[#0f172a]">
                        <p className="text-sm font-bold">{row.region}</p>
                        <p>
                          <strong>Served:</strong>{' '}
                          {Number(row.beneficiaries_served).toLocaleString()}
                        </p>
                        <p>
                          <strong>Population:</strong>{' '}
                          {row.population !== null
                            ? Number(row.population).toLocaleString()
                            : 'No data'}
                        </p>
                        <p>
                          <strong>Served per 1,000:</strong>{' '}
                          {hasData ? row.served_per_1000 : 'No data'}
                        </p>
                        <p>
                          <strong>Record count:</strong>{' '}
                          {Number(row.record_count).toLocaleString()}
                        </p>
                        <p>
                          <strong>Population source:</strong>{' '}
                          {row.population_source ?? 'Not provided'}
                        </p>
                        <p>
                          <strong>Source date:</strong>{' '}
                          {row.population_date
                            ? formatShortDate(row.population_date)
                            : 'Not provided'}
                        </p>
                      </div>
                    </Popup>
                  </CircleMarker>
                )
              })}
            </MapContainer>

            {/* Frosted-Glass Legend */}
            <div className="pointer-events-auto absolute bottom-3 left-3 right-3 z-[400] flex flex-wrap items-center gap-3 rounded-xl border border-white/15 bg-slate-900/80 px-3.5 py-2 text-[11px] text-slate-100 backdrop-blur-md">
              <span className="font-semibold text-slate-300">
                Served / 1,000:
              </span>
              {COVERAGE_COLORS.map((color, idx) => (
                <span key={color} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  {scale.labels[idx]}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-slate-300"
                  style={{ backgroundColor: NO_DATA_COLOR }}
                />
                No data
              </span>
            </div>
          </div>

          {/* Permanent Caveat Bar */}
          <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>
              This map compares services delivered with population size. It does
              not measure need, quality, or people reached more than once.
            </p>
          </div>
        </div>

        {/* Region Detail Side Panel */}
        {selectedRegion && (
          <aside
            aria-label={`Details for ${selectedRegion.region}`}
            className="animate-enter rounded-2xl border border-[#e4ddd0] bg-white p-5 shadow-sm lg:col-span-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#e0533c]">
                  Region Details
                </p>
                <h2 className="font-display mt-0.5 text-xl font-bold text-[#0f172a] dark:text-white">
                  {selectedRegion.region}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close region details"
                onClick={() => setSelectedRegion(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#faf7f2] p-3 dark:bg-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Served</dt>
                <dd className="font-mono-num mt-1 text-lg font-bold text-[#0f172a] dark:text-white">
                  {Number(selectedRegion.beneficiaries_served).toLocaleString()}
                </dd>
              </div>
              <div className="rounded-xl bg-[#faf7f2] p-3 dark:bg-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">
                  Population
                </dt>
                <dd className="font-mono-num mt-1 text-lg font-bold text-[#0f172a] dark:text-white">
                  {selectedRegion.population !== null
                    ? Number(selectedRegion.population).toLocaleString()
                    : 'No data'}
                </dd>
              </div>
              <div className="rounded-xl bg-[#faf7f2] p-3 dark:bg-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">
                  Served / 1,000
                </dt>
                <dd className="font-mono-num mt-1 text-lg font-bold text-[#e0533c]">
                  {selectedRegion.served_per_1000 !== null &&
                  selectedRegion.record_count > 0
                    ? selectedRegion.served_per_1000
                    : 'No data'}
                </dd>
              </div>
              <div className="rounded-xl bg-[#faf7f2] p-3 dark:bg-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Records</dt>
                <dd className="font-mono-num mt-1 text-lg font-bold text-[#0f172a] dark:text-white">
                  {Number(selectedRegion.record_count).toLocaleString()}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-1.5 border-t border-[#e4ddd0] pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <p>
                <strong>Population source:</strong>{' '}
                {selectedRegion.population_source ?? 'Not provided'}
              </p>
              <p>
                <strong>Source date:</strong>{' '}
                {selectedRegion.population_date
                  ? formatShortDate(selectedRegion.population_date)
                  : 'Not provided'}
              </p>
            </div>

            <div className="mt-4 rounded-xl border border-amber-300/60 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              <p className="font-semibold">What this data cannot prove</p>
              <p className="mt-1">
                {selectedRegion.population === null
                  ? 'Without a population figure, coverage per 1,000 cannot be calculated. Grey means missing data, not zero need.'
                  : selectedRegion.record_count === 0
                    ? 'Zero uploaded records may mean either no outreach occurred or reports were not uploaded yet.'
                    : 'High or low services per 1,000 does not prove program quality, local need, or whether the same person was counted multiple times.'}
              </p>
            </div>
          </aside>
        )}
      </div>

      {/* Table View */}
      <div className="rounded-2xl border border-[#e4ddd0] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-[#e4ddd0] px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-[#0f172a] dark:text-white">
            Region coverage table ({visibleRows.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Click any row to open its detail panel. Regions missing coordinates
            or population counts remain listed.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#e4ddd0] text-left text-xs dark:divide-slate-800">
            <thead className="bg-[#faf7f2] text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Region</th>
                <th className="px-4 py-3 font-semibold">Served</th>
                <th className="px-4 py-3 font-semibold">Population</th>
                <th className="px-4 py-3 font-semibold">Served / 1,000</th>
                <th className="px-4 py-3 font-semibold">Records</th>
                <th className="px-4 py-3 font-semibold">Coordinates</th>
                <th className="px-4 py-3 font-semibold">Source &amp; date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4ddd0] dark:divide-slate-800">
              {visibleRows.map((row) => {
                const hasData =
                  row.served_per_1000 !== null && row.record_count > 0
                return (
                  <tr
                    key={row.region}
                    onClick={() => setSelectedRegion(row)}
                    className="cursor-pointer transition-colors hover:bg-[#faf7f2] dark:hover:bg-slate-800/60"
                  >
                    <td className="px-4 py-3 font-semibold text-[#0f172a] dark:text-white">
                      {row.region}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-slate-700 dark:text-slate-300">
                      {Number(row.beneficiaries_served).toLocaleString()}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-slate-700 dark:text-slate-300">
                      {row.population !== null
                        ? Number(row.population).toLocaleString()
                        : 'No data'}
                    </td>
                    <td className="font-mono-num px-4 py-3 font-semibold">
                      {hasData ? (
                        <span className="text-[#e0533c]">
                          {row.served_per_1000}
                        </span>
                      ) : (
                        <span className="bg-hatched-gap rounded px-2 py-0.5 text-slate-600 dark:text-slate-300">
                          No data
                        </span>
                      )}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-slate-700 dark:text-slate-300">
                      {Number(row.record_count).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                      {row.lat !== null && row.lng !== null
                        ? `${row.lat.toFixed(3)}, ${row.lng.toFixed(3)}`
                        : 'Missing'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                      {row.population_source ?? '—'}
                      {row.population_date
                        ? ` (${formatShortDate(row.population_date)})`
                        : ''}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
