export type TrustLevel = 'green' | 'amber' | 'red'

export interface DataTrustInfo {
  level: TrustLevel
  label: string
  explanation: string
  completenessPct: number
}

export interface MonthlyMetricRow {
  month: string
  total_beneficiaries: number
  record_count: number
  total_cost: number | null
  cost_per_beneficiary: number | null
}

export interface MonthlyChartPoint {
  month: string
  label: string
  total_beneficiaries: number | null
  record_count: number
  cost_per_beneficiary: number | null
  isGap: boolean
}

export interface RegionCoverageRow {
  region: string
  lat: number | null
  lng: number | null
  beneficiaries_served: number
  population: number | null
  served_per_1000: number | null
  record_count: number
  population_source: string | null
  population_date: string | null
}

export interface DataQualityRow {
  total_rows: number
  valid_rows: number
  rejected_rows: number
  completeness_pct: number | null
  first_date: string | null
  last_date: string | null
}

export interface PeriodComparison {
  currentValue: number | null
  previousValue: number | null
  percentChange: number | null
  currentLabel: string | null
  previousLabel: string | null
}

export interface ServiceTypeCost {
  serviceType: string
  totalCost: number
  totalBeneficiaries: number
  costPerBeneficiary: number
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

export function formatShortDate(isoDate: string | null): string {
  if (!isoDate) return 'no dated records'
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate)
  if (!match) return isoDate
  const year = match[1]
  const monthIdx = Number(match[2]) - 1
  const day = Number(match[3])
  const monthName = MONTH_NAMES[monthIdx] ?? match[2]
  return `${day} ${monthName} ${year}`
}

export function formatMonthLabel(isoMonth: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(isoMonth)
  if (!match) return isoMonth
  const year = match[1]
  const monthIdx = Number(match[2]) - 1
  return `${MONTH_NAMES[monthIdx] ?? match[2]} ${year}`
}

export function computeDataTrust(params: {
  validRows: number
  totalRows: number
  recordCount: number
  lastDate: string | null
}): DataTrustInfo {
  const { validRows, totalRows, recordCount, lastDate } = params
  const completenessPct =
    totalRows > 0 ? Math.round((validRows / totalRows) * 1000) / 10 : 0

  const dateSuffix = lastDate
    ? `data through ${formatShortDate(lastDate)}`
    : 'no dated records'
  const label = `Based on ${validRows} of ${totalRows} rows - ${dateSuffix}`

  if (totalRows === 0 || completenessPct < 70 || recordCount < 10) {
    const reasons: string[] = []
    if (totalRows === 0) {
      reasons.push('no CSV rows have been imported yet')
    } else {
      if (completenessPct < 70) {
        reasons.push(`only ${completenessPct}% of uploaded rows passed validation (under 70%)`)
      }
      if (recordCount < 10) {
        reasons.push(`only ${recordCount} valid records support this metric (under 10)`)
      }
    }
    return {
      level: 'red',
      label,
      completenessPct,
      explanation: `Low confidence: ${reasons.join(' and ')}. Treat conclusions as preliminary until more clean records are uploaded.`,
    }
  }

  if (completenessPct < 90 || recordCount < 30) {
    const reasons: string[] = []
    if (completenessPct < 90) {
      reasons.push(`${completenessPct}% of uploaded rows passed validation (under 90%)`)
    }
    if (recordCount < 30) {
      reasons.push(`${recordCount} valid records support this metric (under 30)`)
    }
    return {
      level: 'amber',
      label,
      completenessPct,
      explanation: `Moderate confidence: ${reasons.join(' and ')}. Review rejected rows or add more records to strengthen reliability.`,
    }
  }

  return {
    level: 'green',
    label,
    completenessPct,
    explanation: `High confidence: ${completenessPct}% of uploaded rows passed validation across ${recordCount} valid records.`,
  }
}

function addMonths(year: number, month: number, delta: number): [number, number] {
  const zeroBased = year * 12 + (month - 1) + delta
  const nextYear = Math.floor(zeroBased / 12)
  const nextMonth = (zeroBased % 12) + 1
  return [nextYear, nextMonth]
}

function toMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}-01`
}

export function buildMonthlySeriesWithGaps(
  rows: MonthlyMetricRow[],
  range?: { startMonth?: string; endMonth?: string }
): MonthlyChartPoint[] {
  if (rows.length === 0) return []

  const byMonth = new Map<string, MonthlyMetricRow>()
  for (const row of rows) {
    const key = row.month.slice(0, 7) + '-01'
    byMonth.set(key, { ...row, month: key })
  }

  const sortedKeys = Array.from(byMonth.keys()).sort()
  const firstKey = range?.startMonth ? range.startMonth.slice(0, 7) + '-01' : sortedKeys[0]
  const lastKey = range?.endMonth
    ? range.endMonth.slice(0, 7) + '-01'
    : sortedKeys[sortedKeys.length - 1]

  if (firstKey > lastKey) return []

  const startParts = /^(\d{4})-(\d{2})/.exec(firstKey)
  const endParts = /^(\d{4})-(\d{2})/.exec(lastKey)
  if (!startParts || !endParts) return []

  let curYear = Number(startParts[1])
  let curMonth = Number(startParts[2])
  const endYear = Number(endParts[1])
  const endMonth = Number(endParts[2])

  const series: MonthlyChartPoint[] = []
  let guard = 0
  while (
    (curYear < endYear || (curYear === endYear && curMonth <= endMonth)) &&
    guard < 240
  ) {
    guard++
    const key = toMonthKey(curYear, curMonth)
    const existing = byMonth.get(key)
    if (existing) {
      series.push({
        month: key,
        label: formatMonthLabel(key),
        total_beneficiaries: Number(existing.total_beneficiaries),
        record_count: Number(existing.record_count),
        cost_per_beneficiary: existing.cost_per_beneficiary,
        isGap: false,
      })
    } else {
      series.push({
        month: key,
        label: formatMonthLabel(key),
        total_beneficiaries: null,
        record_count: 0,
        cost_per_beneficiary: null,
        isGap: true,
      })
    }

    const [ny, nm] = addMonths(curYear, curMonth, 1)
    curYear = ny
    curMonth = nm
  }

  return series
}

export function computeMomComparison(series: MonthlyChartPoint[]): PeriodComparison {
  const nonGapIndices = series
    .map((pt, idx) => (!pt.isGap ? idx : -1))
    .filter((idx) => idx >= 0)

  if (nonGapIndices.length === 0) {
    return {
      currentValue: null,
      previousValue: null,
      percentChange: null,
      currentLabel: null,
      previousLabel: null,
    }
  }

  const lastIdx = nonGapIndices[nonGapIndices.length - 1]
  const current = series[lastIdx]
  const prev = lastIdx > 0 ? series[lastIdx - 1] : null

  if (!prev || prev.isGap || prev.total_beneficiaries === null) {
    return {
      currentValue: current.total_beneficiaries,
      previousValue: null,
      percentChange: null,
      currentLabel: current.label,
      previousLabel: prev ? prev.label : null,
    }
  }

  const pct =
    prev.total_beneficiaries > 0 && current.total_beneficiaries !== null
      ? Math.round(
          ((current.total_beneficiaries - prev.total_beneficiaries) /
            prev.total_beneficiaries) *
            1000
        ) / 10
      : null

  return {
    currentValue: current.total_beneficiaries,
    previousValue: prev.total_beneficiaries,
    percentChange: pct,
    currentLabel: current.label,
    previousLabel: prev.label,
  }
}

export function computeQoqComparison(series: MonthlyChartPoint[]): PeriodComparison {
  if (series.length < 6) {
    return {
      currentValue: null,
      previousValue: null,
      percentChange: null,
      currentLabel: null,
      previousLabel: null,
    }
  }

  const recent3 = series.slice(-3)
  const prev3 = series.slice(-6, -3)

  const recentSum = recent3.reduce(
    (acc, pt) => acc + (pt.total_beneficiaries ?? 0),
    0
  )
  const prevSum = prev3.reduce(
    (acc, pt) => acc + (pt.total_beneficiaries ?? 0),
    0
  )

  const hasRecentData = recent3.some((pt) => !pt.isGap)
  const hasPrevData = prev3.some((pt) => !pt.isGap)

  if (!hasRecentData || !hasPrevData || prevSum <= 0) {
    return {
      currentValue: hasRecentData ? recentSum : null,
      previousValue: hasPrevData ? prevSum : null,
      percentChange: null,
      currentLabel: `${recent3[0].label}–${recent3[2].label}`,
      previousLabel: `${prev3[0].label}–${prev3[2].label}`,
    }
  }

  const pct = Math.round(((recentSum - prevSum) / prevSum) * 1000) / 10
  return {
    currentValue: recentSum,
    previousValue: prevSum,
    percentChange: pct,
    currentLabel: `${recent3[0].label}–${recent3[2].label}`,
    previousLabel: `${prev3[0].label}–${prev3[2].label}`,
  }
}

export function computeServiceTypeCosts(
  records: Array<{
    service_type: string | null
    beneficiaries: number
    cost: number | null
  }>
): ServiceTypeCost[] {
  const map = new Map<string, { totalCost: number; totalBeneficiaries: number }>()

  for (const row of records) {
    if (row.cost === null || row.cost === undefined) continue
    const label = row.service_type?.trim() || 'Unspecified'
    const entry = map.get(label) ?? { totalCost: 0, totalBeneficiaries: 0 }
    entry.totalCost += Number(row.cost)
    entry.totalBeneficiaries += Number(row.beneficiaries)
    map.set(label, entry)
  }

  const results: ServiceTypeCost[] = []
  for (const [serviceType, agg] of map.entries()) {
    if (agg.totalBeneficiaries <= 0) continue
    results.push({
      serviceType,
      totalCost: agg.totalCost,
      totalBeneficiaries: agg.totalBeneficiaries,
      costPerBeneficiary:
        Math.round((agg.totalCost / agg.totalBeneficiaries) * 100) / 100,
    })
  }

  return results.sort((a, b) => a.costPerBeneficiary - b.costPerBeneficiary)
}

// Arctic Midnight × Electric Mint coverage scale: warm warning tones for the
// least-served regions, resolving into electric mint for the best-covered.
export const COVERAGE_COLORS = [
  '#FF7A6B', // Lowest coverage (step 1 - coral: clearly underserved)
  '#F5B83D', // Low-moderate (step 2 - amber)
  '#5FC9B8', // Moderate (step 3 - teal)
  '#3FD9A6', // High (step 4 - mint strong)
  '#64F5C2', // Highest coverage (step 5 - electric mint)
] as const

export const NO_DATA_COLOR = '#526B80'

export interface CoverageScale {
  thresholds: number[] // 4 cutoffs separating 5 steps
  labels: string[]
}

export function buildCoverageScale(rows: RegionCoverageRow[]): CoverageScale {
  const values = rows
    .filter((r) => r.served_per_1000 !== null && r.record_count > 0)
    .map((r) => Number(r.served_per_1000))
    .sort((a, b) => a - b)

  if (values.length === 0) {
    return {
      thresholds: [1, 2, 3, 4],
      labels: ['0–1', '1–2', '2–3', '3–4', '4+'],
    }
  }

  const min = values[0]
  const max = values[values.length - 1]
  if (min === max) {
    const step = max > 0 ? max / 5 : 1
    const t = [step, step * 2, step * 3, step * 4].map(
      (n) => Math.round(n * 10) / 10
    )
    return {
      thresholds: t,
      labels: [
        `0–${t[0]}`,
        `${t[0]}–${t[1]}`,
        `${t[1]}–${t[2]}`,
        `${t[2]}–${t[3]}`,
        `${t[3]}+`,
      ],
    }
  }

  const span = max - min
  const t = [1, 2, 3, 4].map((i) => Math.round((min + (span * i) / 5) * 10) / 10)
  return {
    thresholds: t,
    labels: [
      `≤ ${t[0]}`,
      `${t[0]}–${t[1]}`,
      `${t[1]}–${t[2]}`,
      `${t[2]}–${t[3]}`,
      `> ${t[3]}`,
    ],
  }
}

export function getCoverageColor(
  row: Pick<RegionCoverageRow, 'served_per_1000' | 'record_count'>,
  scale: CoverageScale
): string {
  if (row.served_per_1000 === null || row.record_count <= 0) {
    return NO_DATA_COLOR
  }
  const val = Number(row.served_per_1000)
  for (let i = 0; i < scale.thresholds.length; i++) {
    if (val <= scale.thresholds[i]) {
      return COVERAGE_COLORS[i]
    }
  }
  return COVERAGE_COLORS[4]
}

export interface TrustScoreResult {
  score: number
  level: TrustLevel
  completenessPct: number
  coveragePct: number
  explanation: string
}

export function computeTrustScore(params: {
  validRows: number
  totalRows: number
  recordCount: number
  regionsWithCoverage: number
  totalRegions: number
}): TrustScoreResult {
  const {
    validRows,
    totalRows,
    recordCount,
    regionsWithCoverage,
    totalRegions,
  } = params

  if (totalRows === 0 || recordCount === 0) {
    return {
      score: 0,
      level: 'red',
      completenessPct: 0,
      coveragePct: 0,
      explanation:
        'No validated records uploaded yet. Upload your CSVs to calculate a Data Trust Score.',
    }
  }

  const completenessPct = Math.round((validRows / totalRows) * 100)
  const volumeScore = Math.min(100, Math.round((recordCount / 60) * 100))
  const coveragePct =
    totalRegions > 0
      ? Math.round((regionsWithCoverage / totalRegions) * 100)
      : 0

  const weighted = Math.round(
    completenessPct * 0.5 + volumeScore * 0.25 + coveragePct * 0.25
  )
  const score = Math.max(0, Math.min(100, weighted))

  const level: TrustLevel =
    completenessPct < 70 || recordCount < 10
      ? 'red'
      : completenessPct < 90 || recordCount < 30
        ? 'amber'
        : 'green'

  return {
    score,
    level,
    completenessPct,
    coveragePct,
    explanation: `Score ${score}/100 combines ${completenessPct}% row validity (50% weight), ${recordCount} valid records (25% weight), and ${regionsWithCoverage} of ${totalRegions} regions with population coverage (25% weight).`,
  }
}

export function computeHeroInsight(
  regions: RegionCoverageRow[]
): string | null {
  const covered = regions.filter(
    (r) => r.served_per_1000 !== null && r.record_count > 0
  )
  if (covered.length < 2) return null

  const avg =
    covered.reduce((sum, r) => sum + Number(r.served_per_1000), 0) /
    covered.length
  if (avg <= 0) return null

  const lowest = covered.reduce((min, r) =>
    Number(r.served_per_1000) < Number(min.served_per_1000) ? r : min
  )
  const pctBelow = Math.round(
    ((avg - Number(lowest.served_per_1000)) / avg) * 100
  )

  if (pctBelow <= 0) {
    return `Service coverage across ${covered.length} regions is balanced around ${avg.toFixed(1)} per 1,000.`
  }

  return `${lowest.region} is serving ${pctBelow}% fewer people per 1,000 than your average.`
}
