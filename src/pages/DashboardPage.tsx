import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DataTrustBadge } from '../components/DataTrustBadge'
import { Sparkline } from '../components/Sparkline'
import {
  EmptyDataState,
  ErrorState,
  LoadingSkeleton,
} from '../components/StateFeedback'
import { TrustScoreRing } from '../components/TrustScoreRing'
import { useAuth } from '../contexts/AuthContext'
import { useCountUp } from '../hooks/useCountUp'
import {
  buildMonthlySeriesWithGaps,
  computeDataTrust,
  computeHeroInsight,
  computeMomComparison,
  computeQoqComparison,
  computeServiceTypeCosts,
  computeTrustScore,
  type DataQualityRow,
  type MonthlyChartPoint,
  type MonthlyMetricRow,
  type RegionCoverageRow,
  type TrustLevel,
} from '../lib/analytics'
import { loadSampleDemoDataset } from '../lib/demoLoader'
import { supabase } from '../lib/supabase'

interface RawRecordRow {
  region: string
  service_date: string
  beneficiaries: number
  service_type: string | null
  cost: number | null
}

const CARD_TRUST_BORDERS: Record<TrustLevel, string> = {
  green:
    'border-emerald-300/80 shadow-[0_8px_24px_-12px_rgba(5,150,105,0.22)] dark:border-emerald-800/80',
  amber:
    'border-amber-300/80 shadow-[0_8px_24px_-12px_rgba(217,119,6,0.24)] dark:border-amber-800/80',
  red: 'border-red-300/80 shadow-[0_8px_24px_-12px_rgba(220,38,38,0.22)] dark:border-red-800/80',
}

function TrendChip({ pct }: { pct: number | null }) {
  if (pct === null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        <ArrowRight className="h-3 w-3" />
        No prior period
      </span>
    )
  }
  if (pct > 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
        <ArrowUpRight className="h-3 w-3" />+{pct}% vs last month
      </span>
    )
  }
  if (pct < 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
        <ArrowDownRight className="h-3 w-3" />
        {pct}% vs last month
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      <ArrowRight className="h-3 w-3" />
      0% vs last month
    </span>
  )
}

function CustomTrendTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: MonthlyChartPoint }>
}) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0].payload

  if (point.isGap) {
    return (
      <div className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
        <p className="font-semibold text-[#0f172a] dark:text-white">
          {point.label}
        </p>
        <p className="mt-0.5 font-medium text-slate-600 dark:text-slate-300">
          No data uploaded for this month
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-[#e4ddd0] bg-white px-3.5 py-2.5 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
      <p className="font-semibold text-[#0f172a] dark:text-white">
        {point.label}
      </p>
      <p className="font-mono-num mt-0.5 font-bold text-[#e0533c]">
        {point.total_beneficiaries?.toLocaleString()} beneficiaries
      </p>
      <p className="text-slate-500 dark:text-slate-400">
        {point.record_count} records
      </p>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [demoLoading, setDemoLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [quality, setQuality] = useState<DataQualityRow | null>(null)
  const [monthly, setMonthly] = useState<MonthlyMetricRow[]>([])
  const [regions, setRegions] = useState<RegionCoverageRow[]>([])
  const [records, setRecords] = useState<RawRecordRow[]>([])

  const [regionFilter, setRegionFilter] = useState<string>('ALL')
  const [startMonth, setStartMonth] = useState<string>('')
  const [endMonth, setEndMonth] = useState<string>('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)

    const [qualRes, monthlyRes, regionsRes, recordsRes] = await Promise.all([
      supabase.from('data_quality').select('*').maybeSingle(),
      supabase
        .from('monthly_metrics')
        .select('*')
        .order('month', { ascending: true }),
      supabase.from('region_coverage').select('*'),
      supabase
        .from('records')
        .select('region, service_date, beneficiaries, service_type, cost')
        .limit(10000),
    ])

    setLoading(false)

    const firstError =
      qualRes.error || monthlyRes.error || regionsRes.error || recordsRes.error
    if (firstError) {
      setError(firstError.message)
      return
    }

    setQuality((qualRes.data as DataQualityRow | null) ?? null)
    setMonthly((monthlyRes.data as MonthlyMetricRow[]) ?? [])
    setRegions((regionsRes.data as RegionCoverageRow[]) ?? [])
    setRecords((recordsRes.data as RawRecordRow[]) ?? [])
  }, [])

  const handleLoadDemo = useCallback(async () => {
    if (!user) return
    setDemoLoading(true)
    setError(null)
    try {
      await loadSampleDemoDataset(user.id)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load demo data.')
    } finally {
      setDemoLoading(false)
    }
  }, [user, loadData])

  useEffect(() => {
    const pendingDemo =
      typeof window !== 'undefined' &&
      window.sessionStorage.getItem('impactmap_pending_demo') === '1'
    if (pendingDemo && user) {
      window.sessionStorage.removeItem('impactmap_pending_demo')
      void handleLoadDemo()
      return
    }
    void loadData()
  }, [loadData, handleLoadDemo, user])

  const trust = useMemo(
    () =>
      computeDataTrust({
        validRows: Number(quality?.valid_rows ?? 0),
        totalRows: Number(quality?.total_rows ?? 0),
        recordCount: records.length,
        lastDate: quality?.last_date ?? null,
      }),
    [quality, records.length]
  )

  const trustScore = useMemo(() => {
    const coveredCount = regions.filter(
      (r) => r.served_per_1000 !== null && r.record_count > 0
    ).length
    return computeTrustScore({
      validRows: Number(quality?.valid_rows ?? 0),
      totalRows: Number(quality?.total_rows ?? 0),
      recordCount: records.length,
      regionsWithCoverage: coveredCount,
      totalRegions: regions.length,
    })
  }, [quality, records.length, regions])

  const totalBeneficiaries = useMemo(
    () => records.reduce((sum, r) => sum + Number(r.beneficiaries), 0),
    [records]
  )
  const animatedTotal = useCountUp(totalBeneficiaries)
  const heroInsight = useMemo(() => computeHeroInsight(regions), [regions])

  const fullMonthlySeries = useMemo(
    () => buildMonthlySeriesWithGaps(monthly),
    [monthly]
  )

  const filteredMonthlySeries = useMemo(() => {
    let sourceRows: MonthlyMetricRow[] = monthly

    if (regionFilter !== 'ALL') {
      const grouped = new Map<string, MonthlyMetricRow>()
      for (const r of records) {
        if (r.region !== regionFilter) continue
        const mKey = r.service_date.slice(0, 7) + '-01'
        const existing = grouped.get(mKey) ?? {
          month: mKey,
          total_beneficiaries: 0,
          record_count: 0,
          total_cost: null,
          cost_per_beneficiary: null,
        }
        existing.total_beneficiaries += Number(r.beneficiaries)
        existing.record_count += 1
        if (r.cost !== null) {
          existing.total_cost = (existing.total_cost ?? 0) + Number(r.cost)
        }
        grouped.set(mKey, existing)
      }
      sourceRows = Array.from(grouped.values()).sort((a, b) =>
        a.month.localeCompare(b.month)
      )
    }

    return buildMonthlySeriesWithGaps(sourceRows, {
      startMonth: startMonth || undefined,
      endMonth: endMonth || undefined,
    })
  }, [monthly, records, regionFilter, startMonth, endMonth])

  const chartData = useMemo(() => {
    const maxVal = filteredMonthlySeries.reduce(
      (max, pt) =>
        pt.total_beneficiaries !== null && pt.total_beneficiaries > max
          ? pt.total_beneficiaries
          : max,
      0
    )
    const bandHeight = maxVal > 0 ? maxVal : 100
    return filteredMonthlySeries.map((pt) => ({
      ...pt,
      gapBand: pt.isGap ? bandHeight : null,
    }))
  }, [filteredMonthlySeries])

  const mom = useMemo(
    () => computeMomComparison(fullMonthlySeries),
    [fullMonthlySeries]
  )
  const qoq = useMemo(
    () => computeQoqComparison(fullMonthlySeries),
    [fullMonthlySeries]
  )

  const leastCovered = useMemo(() => {
    return regions
      .filter((r) => r.served_per_1000 !== null && r.record_count > 0)
      .sort((a, b) => Number(a.served_per_1000) - Number(b.served_per_1000))
      .slice(0, 5)
  }, [regions])

  const serviceCosts = useMemo(
    () => computeServiceTypeCosts(records),
    [records]
  )

  const missingMonths = useMemo(
    () => fullMonthlySeries.filter((pt) => pt.isGap),
    [fullMonthlySeries]
  )

  const regionOptions = useMemo(() => {
    const names = new Set<string>()
    for (const r of records) names.add(r.region)
    return Array.from(names).sort()
  }, [records])

  const sparkBeneficiaries = useMemo(
    () => fullMonthlySeries.map((pt) => pt.total_beneficiaries),
    [fullMonthlySeries]
  )

  const sparkCoverage = useMemo(
    () =>
      leastCovered.map((r) =>
        r.served_per_1000 !== null ? Number(r.served_per_1000) : null
      ),
    [leastCovered]
  )

  if (loading || demoLoading) {
    return (
      <section aria-labelledby="dashboard-heading" className="space-y-6">
        <h1
          id="dashboard-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
        >
          Dashboard
        </h1>
        <LoadingSkeleton cards={5} />
      </section>
    )
  }

  if (error) {
    return (
      <section aria-labelledby="dashboard-heading" className="space-y-6">
        <h1
          id="dashboard-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
        >
          Dashboard
        </h1>
        <ErrorState message={error} onRetry={loadData} />
      </section>
    )
  }

  if ((quality?.total_rows ?? 0) === 0 && records.length === 0) {
    return (
      <section aria-labelledby="dashboard-heading" className="space-y-6">
        <h1
          id="dashboard-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
        >
          Dashboard
        </h1>

        <div className="rounded-2xl border border-[#e4ddd0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-[#0f172a] dark:text-white">
            How it works
          </h2>
          <ol className="mt-4 grid gap-4 text-sm text-slate-600 sm:grid-cols-3 dark:text-slate-300">
            <li className="rounded-xl bg-[#faf7f2] p-4 dark:bg-slate-800/70">
              <p className="font-semibold text-[#e0533c]">
                1. Upload your CSVs
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Import program records and region populations. Bad rows are
                named so you can fix them before importing.
              </p>
            </li>
            <li className="rounded-xl bg-[#faf7f2] p-4 dark:bg-slate-800/70">
              <p className="font-semibold text-[#e0533c]">
                2. Check Data Trust
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Every metric shows how many rows back it up. Missing months
                appear as hatched gaps, never zeros.
              </p>
            </li>
            <li className="rounded-xl bg-[#faf7f2] p-4 dark:bg-slate-800/70">
              <p className="font-semibold text-[#e0533c]">
                3. Spot coverage gaps
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Compare services per 1,000 people on the map while seeing
                clearly what the data cannot prove.
              </p>
            </li>
          </ol>
        </div>

        <EmptyDataState onLoadDemo={handleLoadDemo} demoLoading={demoLoading} />
      </section>
    )
  }

  const completenessDisplay =
    quality?.completeness_pct !== null && quality?.completeness_pct !== undefined
      ? `${quality.completeness_pct}%`
      : '—'

  const cardBorderGlow = CARD_TRUST_BORDERS[trust.level]

  return (
    <section aria-labelledby="dashboard-heading" className="space-y-6">
      {/* Hero Banner */}
      <div className="animate-enter rounded-2xl border border-[#e4ddd0] bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#e0533c]">
              Honest Impact Overview
            </p>
            <h1
              id="dashboard-heading"
              className="font-display mt-2 text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl dark:text-white"
            >
              <span className="font-mono-num">
                {animatedTotal.toLocaleString()}
              </span>{' '}
              <span className="text-2xl font-semibold text-slate-600 sm:text-3xl dark:text-slate-300">
                services delivered
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {heroInsight ??
                'Upload a Regions CSV with population counts to unlock per-1,000 coverage insights.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/map"
                className="rounded-xl bg-[#0f172a] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-[#e0533c] dark:hover:bg-[#c6412b]"
              >
                Explore coverage map
              </Link>
              <Link
                to="/upload"
                className="rounded-xl border border-[#e4ddd0] bg-[#faf7f2] px-4 py-2 text-xs font-semibold text-[#0f172a] transition-colors hover:bg-[#f1ebe1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Upload more CSVs
              </Link>
            </div>
          </div>

          <TrustScoreRing trustScore={trustScore} />
        </div>
      </div>

      {/* 5 Decision-Question Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Card 1 */}
        <article
          style={{ animationDelay: '40ms' }}
          className={`animate-enter rounded-2xl border bg-white p-5 transition-all hover:-translate-y-0.5 dark:bg-slate-900 ${cardBorderGlow}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                1. Serving more than last period?
              </h2>
              <p className="font-mono-num mt-2 text-2xl font-bold text-[#0f172a] dark:text-white">
                {mom.currentValue !== null
                  ? `${mom.currentValue.toLocaleString()}`
                  : '—'}
              </p>
            </div>
            <Sparkline values={sparkBeneficiaries} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <TrendChip pct={mom.percentChange} />
            {mom.currentLabel && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {mom.currentLabel}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            3-month trend:{' '}
            {qoq.percentChange !== null
              ? `${qoq.percentChange > 0 ? '+' : ''}${qoq.percentChange}% (${qoq.currentLabel})`
              : 'Need 6 months to compare'}
          </p>
          <DataTrustBadge trust={trust} />
        </article>

        {/* Card 2 */}
        <article
          style={{ animationDelay: '90ms' }}
          className={`animate-enter rounded-2xl border bg-white p-5 transition-all hover:-translate-y-0.5 dark:bg-slate-900 ${cardBorderGlow}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                2. Least covered per 1,000
              </h2>
              <p className="font-display mt-2 truncate text-2xl font-bold text-[#0f172a] dark:text-white">
                {leastCovered.length > 0 ? leastCovered[0].region : 'No data'}
              </p>
            </div>
            <Sparkline values={sparkCoverage} stroke="#d97706" />
          </div>
          {leastCovered.length > 0 ? (
            <ol className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {leastCovered.map((r, idx) => (
                <li key={r.region} className="flex justify-between">
                  <span className="truncate">
                    {idx + 1}. {r.region}
                  </span>
                  <span className="font-mono-num font-semibold text-[#0f172a] dark:text-white">
                    {r.served_per_1000} / 1k
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Upload region populations to rank coverage.
            </p>
          )}
          <DataTrustBadge trust={trust} />
        </article>

        {/* Card 3 */}
        <article
          style={{ animationDelay: '140ms' }}
          className={`animate-enter rounded-2xl border bg-white p-5 transition-all hover:-translate-y-0.5 dark:bg-slate-900 ${cardBorderGlow}`}
        >
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            3. Lowest cost per beneficiary
          </h2>
          {serviceCosts.length > 0 ? (
            <>
              <p className="font-display mt-2 text-2xl font-bold text-[#0f172a] dark:text-white">
                {serviceCosts[0].serviceType}
              </p>
              <p className="font-mono-num mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                ${serviceCosts[0].costPerBeneficiary.toFixed(2)} / beneficiary
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Across {serviceCosts[0].totalBeneficiaries.toLocaleString()}{' '}
                beneficiaries
              </p>
            </>
          ) : (
            <p className="mt-2 text-xl font-bold text-slate-500 dark:text-slate-400">
              cost not provided
            </p>
          )}
          <DataTrustBadge trust={trust} />
        </article>

        {/* Card 4 */}
        <article
          style={{ animationDelay: '190ms' }}
          className={`animate-enter rounded-2xl border bg-white p-5 transition-all hover:-translate-y-0.5 dark:bg-slate-900 ${cardBorderGlow}`}
        >
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            4. Which months are missing data?
          </h2>
          <p className="font-mono-num mt-2 text-2xl font-bold text-[#0f172a] dark:text-white">
            {missingMonths.length === 0
              ? 'No gaps'
              : `${missingMonths.length} gap${missingMonths.length === 1 ? '' : 's'}`}
          </p>
          {missingMonths.length > 0 ? (
            <p className="mt-1.5 inline-block rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-950 dark:bg-amber-950/70 dark:text-amber-200">
              Missing: {missingMonths.map((m) => m.label).join(', ')}
            </p>
          ) : (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Every month in range has uploaded records.
            </p>
          )}
          <DataTrustBadge trust={trust} />
        </article>

        {/* Card 5 */}
        <article
          style={{ animationDelay: '240ms' }}
          className={`animate-enter rounded-2xl border bg-white p-5 transition-all hover:-translate-y-0.5 dark:bg-slate-900 ${cardBorderGlow}`}
        >
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            5. How complete is our data?
          </h2>
          <p className="font-mono-num mt-2 text-2xl font-bold text-[#0f172a] dark:text-white">
            {completenessDisplay}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {Number(quality?.rejected_rows ?? 0).toLocaleString()} rejected of{' '}
            {Number(quality?.total_rows ?? 0).toLocaleString()} uploaded rows
          </p>
          <DataTrustBadge trust={trust} />
        </article>
      </div>

      {/* Monthly Beneficiaries Smooth Area Chart */}
      <div className="rounded-2xl border border-[#e4ddd0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0f172a] dark:text-white">
              Monthly beneficiaries trend
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Hatched grey bands mark &ldquo;No data uploaded&rdquo; months
              (never zero-filled).
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="trend-region"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Region
              </label>
              <select
                id="trend-region"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="mt-1 rounded-xl border border-[#e4ddd0] bg-white px-2.5 py-1.5 text-xs text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="ALL">All regions</option>
                {regionOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="trend-start"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                From month
              </label>
              <input
                id="trend-start"
                type="month"
                value={startMonth}
                onChange={(e) => setStartMonth(e.target.value)}
                className="mt-1 rounded-xl border border-[#e4ddd0] bg-white px-2.5 py-1.5 text-xs text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="trend-end"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                To month
              </label>
              <input
                id="trend-end"
                type="month"
                value={endMonth}
                onChange={(e) => setEndMonth(e.target.value)}
                className="mt-1 rounded-xl border border-[#e4ddd0] bg-white px-2.5 py-1.5 text-xs text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {(regionFilter !== 'ALL' || startMonth !== '' || endMonth !== '') && (
              <button
                type="button"
                onClick={() => {
                  setRegionFilter('ALL')
                  setStartMonth('')
                  setEndMonth('')
                }}
                className="rounded-xl border border-[#e4ddd0] bg-[#faf7f2] px-3 py-1.5 text-xs font-semibold text-[#e0533c] hover:bg-[#f1ebe1] dark:border-slate-700 dark:bg-slate-800"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 h-76 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#e4ddd0] text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No records match the selected filters.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 14, right: 20, left: 0, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="area-coral" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e0533c" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#e0533c" stopOpacity={0.02} />
                  </linearGradient>
                  <pattern
                    id="gap-hatch"
                    width="8"
                    height="8"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect
                      width="8"
                      height="8"
                      fill="#94a3b8"
                      fillOpacity="0.14"
                    />
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="8"
                      stroke="#94a3b8"
                      strokeWidth="2"
                      strokeOpacity="0.55"
                    />
                  </pattern>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#94a3b8"
                  strokeOpacity={0.25}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip content={<CustomTrendTooltip />} />
                <Bar
                  dataKey="gapBand"
                  fill="url(#gap-hatch)"
                  barSize={46}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="total_beneficiaries"
                  stroke="#e0533c"
                  strokeWidth={2.5}
                  fill="url(#area-coral)"
                  dot={{ r: 4, fill: '#e0533c', strokeWidth: 2, stroke: '#fff' }}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  )
}
