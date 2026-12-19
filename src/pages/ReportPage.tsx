import { AlertTriangle, Printer } from 'lucide-react'
import { useMemo } from 'react'
import { DataTrustBadge } from '../components/DataTrustBadge'
import { Sparkline } from '../components/Sparkline'
import { EmptyDataState, ErrorState, LoadingSkeleton } from '../components/StateFeedback'
import { TrustScoreRing } from '../components/TrustScoreRing'
import {
  buildMonthlySeriesWithGaps,
  computeDataTrust,
  computeTrustScore,
  type DataQualityRow,
  type MonthlyMetricRow,
  type RegionCoverageRow,
} from '../lib/analytics'
import { supabase } from '../lib/supabase'
import { useEffect, useState } from 'react'

interface RawRecordRow {
  region: string
  service_date: string
  beneficiaries: number
  service_type: string | null
  cost: number | null
}

export function ReportPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [quality, setQuality] = useState<DataQualityRow | null>(null)
  const [monthly, setMonthly] = useState<MonthlyMetricRow[]>([])
  const [regions, setRegions] = useState<RegionCoverageRow[]>([])
  const [records, setRecords] = useState<RawRecordRow[]>([])

  useEffect(() => {
    let active = true
    ;(async () => {
      const [qualRes, monthlyRes, regionsRes, recordsRes] = await Promise.all([
        supabase.from('data_quality').select('*').maybeSingle(),
        supabase.from('monthly_metrics').select('*').order('month', { ascending: true }),
        supabase.from('region_coverage').select('*'),
        supabase.from('records').select('region, service_date, beneficiaries, service_type, cost').limit(10000),
      ])
      if (!active) return
      const firstError = qualRes.error || monthlyRes.error || regionsRes.error || recordsRes.error
      if (firstError) {
        setError(firstError.message)
        setLoading(false)
        return
      }
      setQuality((qualRes.data as DataQualityRow | null) ?? null)
      setMonthly((monthlyRes.data as MonthlyMetricRow[]) ?? [])
      setRegions((regionsRes.data as RegionCoverageRow[]) ?? [])
      setRecords((recordsRes.data as RawRecordRow[]) ?? [])
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [])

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

  const series = useMemo(() => buildMonthlySeriesWithGaps(monthly), [monthly])
  const gaps = useMemo(() => series.filter((p) => p.isGap), [series])
  const totalBeneficiaries = useMemo(
    () => records.reduce((s, r) => s + Number(r.beneficiaries), 0),
    [records]
  )

  const underserved = useMemo(() => {
    return regions
      .filter((r) => r.served_per_1000 !== null && r.record_count > 0)
      .sort((a, b) => Number(a.served_per_1000) - Number(b.served_per_1000))
      .slice(0, 5)
  }, [regions])

  if (loading) {
    return (
      <section aria-labelledby="report-heading" className="space-y-6">
        <h1 id="report-heading" className="hero-display text-4xl text-[#163300] dark:text-[#f2f7ec]">
          Funder report
        </h1>
        <LoadingSkeleton cards={3} />
      </section>
    )
  }

  if (error) {
    return (
      <section aria-labelledby="report-heading" className="space-y-6">
        <h1 id="report-heading" className="hero-display text-4xl text-[#163300] dark:text-[#f2f7ec]">
          Funder report
        </h1>
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      </section>
    )
  }

  if ((quality?.total_rows ?? 0) === 0 && records.length === 0) {
    return (
      <section aria-labelledby="report-heading" className="space-y-6">
        <h1 id="report-heading" className="hero-display text-4xl text-[#163300] dark:text-[#f2f7ec]">
          Funder report
        </h1>
        <EmptyDataState
          title="Nothing to report yet"
          description="Upload CSVs or load the demo data first — a report needs something honest to say."
        />
      </section>
    )
  }

  return (
    <section aria-labelledby="report-heading" className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="label-sm uppercase tracking-widest">Illustrative data</p>
          <h1 id="report-heading" className="hero-display mt-1 text-4xl text-[#163300] dark:text-[#f2f7ec]">
            One-page funder report
          </h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-pill btn-primary btn-sm"
        >
          <Printer className="h-4 w-4" strokeWidth={1.75} />
          Print / Save as PDF
        </button>
      </div>

      <div className="card space-y-6 p-6 sm:p-8">
        {/* Headline numbers */}
        <div className="print-card grid gap-6 sm:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="label-sm uppercase tracking-widest">Headline</p>
            <p className="hero-display mt-2 text-6xl text-[#163300]">
              {totalBeneficiaries.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-[#454745]">
              people served across {new Set(records.map((r) => r.region)).size} regions
            </p>
            <DataTrustBadge trust={trust} />
          </div>
          <TrustScoreRing trustScore={trustScore} />
        </div>

        {/* Trend with gaps */}
        <div className="print-card border-t border-[#e5e9e0] pt-5">
          <p className="label-sm uppercase tracking-widest">Trend</p>
          <div className="mt-3 flex items-center gap-4">
            <Sparkline values={series.map((p) => p.total_beneficiaries)} />
            <div className="text-sm text-[#454745]">
              {gaps.length === 0 ? (
                <p>Every month in range has data.</p>
              ) : (
                <p className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#f5b83d]" strokeWidth={1.75} />
                  {gaps.map((g) => g.label).join(', ')}{' '}
                  {gaps.length === 1 ? 'has' : 'have'} no data. We left the gap.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Underserved list */}
        <div className="print-card border-t border-[#e5e9e0] pt-5">
          <p className="label-sm uppercase tracking-widest">Least covered per 1,000</p>
          {underserved.length === 0 ? (
            <p className="mt-2 text-sm text-[#454745]">
              Upload region populations to rank coverage.
            </p>
          ) : (
            <ol className="font-mono-num mt-3 space-y-1.5 text-sm">
              {underserved.map((r, i) => (
                <li key={r.region} className="flex justify-between">
                  <span className="font-sans font-semibold text-[#163300]">
                    {i + 1}. {r.region}
                  </span>
                  <span>{r.served_per_1000} per 1,000</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Stress-test verdict (static framing) */}
        <div className="print-card border-t border-[#e5e9e0] pt-5">
          <p className="label-sm uppercase tracking-widest">Stress test</p>
          <p className="mt-2 text-sm leading-relaxed text-[#454745]">
            Rankings were stress-tested against three scenarios: excluding
            low-confidence rows, filling missing populations with the median, and
            population 15% lower. See the Decide page for the live verdict on
            your current data.
          </p>
        </div>

        {/* What this report cannot prove */}
        <div className="print-card rounded-2xl border-2 border-dashed border-[#f5b83d] bg-[#f5b83d]/10 p-5">
          <h2 className="text-base font-bold text-[#163300]">
            What this report cannot prove
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-[#454745]">
            <li>• That people served are unique individuals — repeat visits count each time.</li>
            <li>• That every region's population figure is current or accurate.</li>
            <li>
              • Anything about months with no data:{' '}
              {gaps.length > 0 ? gaps.map((g) => g.label).join(', ') : 'none in this range'}.
            </li>
            <li>• Cause and effect — we show where services went, not what changed because of them.</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
