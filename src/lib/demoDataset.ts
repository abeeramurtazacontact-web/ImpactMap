import Papa from 'papaparse'
import { SAMPLE_RECORDS_CSV, SAMPLE_REGIONS_CSV } from '../data/sampleCsvs'
import {
  buildMonthlySeriesWithGaps,
  computeHeroInsight,
  computeTrustScore,
  type MonthlyChartPoint,
  type MonthlyMetricRow,
  type RegionCoverageRow,
  type TrustScoreResult,
} from './analytics'
import {
  guessRecordColumnMapping,
  guessRegionColumnMapping,
  validateRecordRows,
  validateRegionRows,
  type RejectedRowItem,
} from './csvValidation'

export interface DemoViewModel {
  totalBeneficiaries: number
  totalRecords: number
  totalUploadedRows: number
  validRows: number
  rejectedRows: number
  completenessPct: number
  totalRegions: number
  regionsWithCoverage: number
  gapMonths: MonthlyChartPoint[]
  trustScore: TrustScoreResult
  monthlySeries: MonthlyChartPoint[]
  /** Regions with a usable served-per-1,000 value, ascending (most underserved first). */
  rankedCoverage: RegionCoverageRow[]
  /** Regions that cannot be ranked because population is missing. */
  noDataRegions: RegionCoverageRow[]
  rejected: RejectedRowItem[]
  heroInsight: string | null
}

function parseCsv(csvText: string) {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  })
  const headers = (result.meta.fields ?? []).filter((h) => h.length > 0)
  const rows = result.data.map((raw, idx) => ({ rowNumber: idx + 1, raw }))
  return { headers, rows }
}

/**
 * Builds the demo view model entirely client-side from the illustrative sample
 * CSVs, using the exact same parsing, validation and analytics functions the
 * authenticated app uses. No network calls, no Supabase, no fabricated figures.
 */
export function computeDemoViewModel(): DemoViewModel {
  const regionsParsed = parseCsv(SAMPLE_REGIONS_CSV)
  const regionValidation = validateRegionRows(
    regionsParsed.rows,
    guessRegionColumnMapping(regionsParsed.headers),
    'YYYY-MM-DD'
  )

  const recordsParsed = parseCsv(SAMPLE_RECORDS_CSV)
  const recordValidation = validateRecordRows(
    recordsParsed.rows,
    guessRecordColumnMapping(recordsParsed.headers),
    'YYYY-MM-DD'
  )

  const servedByRegion = new Map<string, { served: number; count: number }>()
  for (const record of recordValidation.valid) {
    const key = record.region.toLowerCase()
    const entry = servedByRegion.get(key) ?? { served: 0, count: 0 }
    entry.served += record.beneficiaries
    entry.count += 1
    servedByRegion.set(key, entry)
  }

  const coverage: RegionCoverageRow[] = regionValidation.valid.map((region) => {
    const agg = servedByRegion.get(region.name.toLowerCase())
    const served = agg?.served ?? 0
    const count = agg?.count ?? 0
    const servedPer1000 =
      region.population && region.population > 0
        ? Math.round((served / region.population) * 1000 * 10) / 10
        : null
    return {
      region: region.name,
      lat: region.lat,
      lng: region.lng,
      beneficiaries_served: served,
      population: region.population,
      served_per_1000: servedPer1000,
      record_count: count,
      population_source: region.population_source,
      population_date: region.population_date,
    }
  })

  const covered = coverage.filter(
    (r) => r.served_per_1000 !== null && r.record_count > 0
  )
  const rankedCoverage = [...covered].sort(
    (a, b) => Number(a.served_per_1000) - Number(b.served_per_1000)
  )
  const noDataRegions = coverage.filter((r) => r.served_per_1000 === null)

  const monthlyAgg = new Map<string, MonthlyMetricRow>()
  for (const record of recordValidation.valid) {
    const monthKey = record.service_date.slice(0, 7) + '-01'
    const entry =
      monthlyAgg.get(monthKey) ??
      ({
        month: monthKey,
        total_beneficiaries: 0,
        record_count: 0,
        total_cost: null,
        cost_per_beneficiary: null,
      } satisfies MonthlyMetricRow)
    entry.total_beneficiaries += record.beneficiaries
    entry.record_count += 1
    if (record.cost !== null) {
      entry.total_cost = (entry.total_cost ?? 0) + record.cost
    }
    monthlyAgg.set(monthKey, entry)
  }

  const monthlySeries = buildMonthlySeriesWithGaps(
    Array.from(monthlyAgg.values()).sort((a, b) => a.month.localeCompare(b.month))
  )

  const totalBeneficiaries = recordValidation.valid.reduce(
    (sum, r) => sum + r.beneficiaries,
    0
  )
  const validRows = recordValidation.valid.length
  const totalUploadedRows = recordValidation.totalRows
  const completenessPct =
    totalUploadedRows > 0 ? Math.round((validRows / totalUploadedRows) * 100) : 0

  const trustScore = computeTrustScore({
    validRows,
    totalRows: totalUploadedRows,
    recordCount: validRows,
    regionsWithCoverage: covered.length,
    totalRegions: coverage.length,
  })

  return {
    totalBeneficiaries,
    totalRecords: validRows,
    totalUploadedRows,
    validRows,
    rejectedRows: recordValidation.rejected.length,
    completenessPct,
    totalRegions: coverage.length,
    regionsWithCoverage: covered.length,
    gapMonths: monthlySeries.filter((pt) => pt.isGap),
    trustScore,
    monthlySeries,
    rankedCoverage,
    noDataRegions,
    rejected: recordValidation.rejected,
    heroInsight: computeHeroInsight(coverage),
  }
}
