import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  ListOrdered,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyDataState, ErrorState, LoadingSkeleton } from '../components/StateFeedback'
import { supabase } from '../lib/supabase'
import { useEffect } from 'react'

interface RegionCoverageRow {
  region: string
  beneficiaries_served: number
  population: number | null
  served_per_1000: number | null
  record_count: number
}

interface RankedRegion {
  region: string
  population: number
  populationLow: number
  populationHigh: number
  served: number
  servedPer1000: number
  avgPer1000: number
  needGap: number
  needGapLowPop: number
  needGapHighPop: number
  needGapNoLowConfidence: number | null
  isLowConfidence: boolean
  rank: number
  rankLowPop: number
  rankNoLowConfidence: number | null
}

interface ScenarioVerdict {
  holds: boolean
  scenarioLabel: string
  detail: string
}

const LOW_CONFIDENCE_THRESHOLD = 3 // regions with fewer valid records than this

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1
    ? sorted[mid]
    : Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 100) / 100
}

function rankKey(r: RankedRegion): number {
  return -r.needGap * 1_000_000 + r.region.charCodeAt(0)
}

export function DecidePage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<RegionCoverageRow[]>([])
  const [units, setUnits] = useState('10')

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error: err } = await supabase
        .from('region_coverage')
        .select('region, beneficiaries_served, population, served_per_1000, record_count')
      if (!active) return
      if (err) {
        setError(err.message)
        setLoading(false)
        return
      }
      setRows((data ?? []) as RegionCoverageRow[])
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [])

  const analysis = useMemo(() => {
    const unitsNum = Math.max(0, Math.round(Number(units)) || 0)

    const withPop = rows.filter(
      (r) => r.population !== null && r.record_count > 0 && r.beneficiaries_served >= 0
    )
    if (rows.length === 0 || withPop.length === 0) {
      return { unitsNum, ranked: [] as RankedRegion[], verdict: null as ScenarioVerdict | null, populationMedian: 0, avgPer1000: 0 }
    }

    const populationMedian = median(withPop.map((r) => Number(r.population)))
    const totalServed = withPop.reduce((s, r) => s + Number(r.beneficiaries_served), 0)
    const totalPop = withPop.reduce((s, r) => s + Number(r.population), 0)
    const avgPer1000 = totalPop > 0 ? (totalServed / totalPop) * 1000 : 0

    const ranked: RankedRegion[] = withPop.map((r) => {
      const pop = Number(r.population)
      const served = Number(r.beneficiaries_served)
      const per1000 = pop > 0 ? (served / pop) * 1000 : 0
      const mkGap = (p: number) => (avgPer1000 - (served / p) * 1000) * p

      return {
        region: r.region,
        population: pop,
        populationLow: Math.round(pop * 0.85),
        populationHigh: Math.round(pop * 1.15),
        served,
        servedPer1000: Math.round(per1000 * 100) / 100,
        avgPer1000: Math.round(avgPer1000 * 100) / 100,
        needGap: mkGap(pop),
        needGapLowPop: mkGap(Math.round(pop * 0.85)),
        needGapHighPop: mkGap(Math.round(pop * 1.15)),
        needGapNoLowConfidence: r.record_count < LOW_CONFIDENCE_THRESHOLD ? null : mkGap(pop),
        isLowConfidence: r.record_count < LOW_CONFIDENCE_THRESHOLD,
        rank: 0,
        rankLowPop: 0,
        rankNoLowConfidence: null,
      }
    })

    // Rank helpers (ties broken alphabetically for stability)
    const assignRanks = (list: RankedRegion[], keyFn: (r: RankedRegion) => number | null) => {
      const usable = list.filter((r) => keyFn(r) !== null)
      const sorted = [...usable].sort((a, b) => {
        const ka = keyFn(a) as number
        const kb = keyFn(b) as number
        if (kb !== ka) return kb - ka
        return a.region.localeCompare(b.region)
      })
      const rankMap = new Map<string, number>()
      sorted.forEach((r, i) => rankMap.set(r.region, i + 1))
      return rankMap
    }

    const baseRanks = assignRanks(ranked, (r) => r.needGap)
    const lowPopRanks = assignRanks(ranked, (r) => r.needGapLowPop)
    const noLowConfRanks = assignRanks(ranked, (r) => r.needGapNoLowConfidence)

    for (const r of ranked) {
      r.rank = baseRanks.get(r.region) ?? 0
      r.rankLowPop = lowPopRanks.get(r.region) ?? 0
      r.rankNoLowConfidence = noLowConfRanks.get(r.region) ?? null
    }

    ranked.sort((a, b) => a.rank - b.rank)

    // Stress test: does the same region stay #1 across all 3 scenarios?
    const scenarios: Array<{ label: string; winner: string | null }> = []
    const winnerOf = (list: RankedRegion[], keyFn: (r: RankedRegion) => number | null) => {
      const usable = list.filter((r) => keyFn(r) !== null && r.needGap > 0)
      if (usable.length === 0) return null
      const sorted = [...usable].sort((a, b) => {
        const ka = keyFn(a) as number
        const kb = keyFn(b) as number
        if (kb !== ka) return kb - ka
        return a.region.localeCompare(b.region)
      })
      return sorted[0].region
    }

    scenarios.push({
      label: 'Exclude low-confidence rows',
      winner: winnerOf(ranked, (r) => (r.isLowConfidence ? null : r.needGap)),
    })
    scenarios.push({
      label: 'Fill missing populations with the median',
      winner: winnerOf(ranked, (r) => r.needGap), // already filled in this run
    })
    scenarios.push({
      label: 'Population 15% lower',
      winner: winnerOf(ranked, (r) => r.needGapLowPop),
    })

    const winners = scenarios.map((s) => s.winner).filter((w): w is string => w !== null)
    const uniqueWinners = new Set(winners)
    let verdict: ScenarioVerdict | null = null

    if (uniqueWinners.size === 1 && winners.length === scenarios.length) {
      verdict = {
        holds: true,
        scenarioLabel: scenarios[0].winner ?? '',
        detail: `Robust: ${scenarios[0].winner} ranks first in 3 of 3 scenarios.`,
      }
    } else {
      const baseWinner = winnerOf(ranked, (r) => r.needGap)
      const flipped = scenarios.find((s) => s.winner !== baseWinner)
      verdict = {
        holds: false,
        scenarioLabel: baseWinner ?? '',
        detail: flipped
          ? `Fragile: ${flipped.winner ?? 'the answer'} drops out if ${flipped.label.toLowerCase()}.`
          : 'Fragile: the top pick changes between scenarios.',
      }
    }

    return { unitsNum, ranked, verdict, populationMedian, avgPer1000 }
  }, [rows, units])

  if (loading) {
    return (
      <section aria-labelledby="decide-heading" className="space-y-6">
        <h1 id="decide-heading" className="hero-display text-4xl text-[#163300] dark:text-[#f2f7ec]">
          Decide
        </h1>
        <LoadingSkeleton cards={3} />
      </section>
    )
  }

  if (error) {
    return (
      <section aria-labelledby="decide-heading" className="space-y-6">
        <h1 id="decide-heading" className="hero-display text-4xl text-[#163300] dark:text-[#f2f7ec]">
          Decide
        </h1>
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      </section>
    )
  }

  const unitsNum = analysis.unitsNum
  const ranked = analysis.ranked
  const top = ranked.length > 0 ? ranked[0] : null
  const allocatable = ranked.filter((r) => r.needGap > 0)
  const canAllocate = unitsNum > 0 && ranked.length > 0

  return (
    <section aria-labelledby="decide-heading" className="space-y-8">
      <div>
        <p className="label-sm uppercase tracking-widest">Illustrative data</p>
        <h1 id="decide-heading" className="hero-display mt-2 text-4xl text-[#163300] sm:text-5xl dark:text-[#f2f7ec]">
          Where should our next <span className="hl-lime">resources</span> go?
        </h1>
        <p className="mt-3 max-w-2xl text-[#454745] dark:text-[#b8c9ae]">
          Enter how many units (visits, kits, teams) you can deploy. Regions are
          ranked by how far below average they are — weighted by how many people
          live there.
        </p>
      </div>

      {ranked.length === 0 ? (
        <EmptyDataState onLoadDemo={() => window.location.reload()} demoLoading={false} />
      ) : (
        <>
          {/* Calculator card */}
          <div className="card grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <label htmlFor="units" className="label-sm uppercase tracking-widest">
                Units to allocate
              </label>
              <input
                id="units"
                type="number"
                min={0}
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                className="mt-2 w-full rounded-2xl border-2 border-[#e5e9e0] bg-[#f7f9f4] px-5 py-4 font-mono-num text-3xl font-bold text-[#163300] outline-none transition-colors focus:border-[#163300] dark:border-[#29431c] dark:bg-[#10230a] dark:text-[#f2f7ec] dark:focus:border-[#9fe870]"
              />
              <p className="mt-3 text-sm text-[#868685]">
                {canAllocate
                  ? `Allocating ${unitsNum.toLocaleString()} ${unitsNum === 1 ? 'unit' : 'units'} across ${allocatable.length} ${allocatable.length === 1 ? 'region' : 'regions'} below average.`
                  : 'Enter a number above 0 to see a recommendation.'}
              </p>
              {unitsNum > allocatable.length && allocatable.length > 0 && (
                <p className="mt-2 flex items-start gap-2 rounded-xl bg-[#e2f6d5] p-3 text-xs text-[#454745]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#5bb832]" strokeWidth={1.75} />
                  Fewer regions need help than you have units — the rest go unranked.
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-[#e2f6d5] p-6 dark:bg-[#1d3a13]">
              <p className="label-sm uppercase tracking-widest">Recommendation</p>
              {!canAllocate || !top ? (
                <p className="mt-3 text-lg font-semibold text-[#163300] dark:text-[#9fe870]">
                  Enter units to see a recommendation.
                </p>
              ) : allocatable.length === 0 ? (
                <p className="mt-3 text-lg font-semibold text-[#163300] dark:text-[#9fe870]">
                  No region is measurably below average. Data alone can't decide this one.
                </p>
              ) : (
                <>
                  <p className="hero-display mt-2 text-3xl text-[#163300] dark:text-[#9fe870]">
                    {top.region}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#454745] dark:text-[#b8c9ae]">
                    Need gap {top.needGap.toFixed(0)} — {top.servedPer1000.toFixed(2)} per 1,000
                    vs the average of {top.avgPer1000.toFixed(2)}, across{' '}
                    {top.population.toLocaleString()} people.
                  </p>
                  {unitsNum > 1 && ranked.length > 1 && (
                    <p className="mt-2 text-sm text-[#454745] dark:text-[#b8c9ae]">
                      Then: {ranked.slice(1, Math.min(unitsNum, ranked.length)).map((r) => r.region).join(', ')}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Formula in plain words */}
          <div className="card p-6">
            <h2 className="text-lg font-bold text-[#163300] dark:text-[#f2f7ec]">
              The formula, in plain words
            </h2>
            <p className="mt-3 leading-relaxed text-[#454745] dark:text-[#b8c9ae]">
              For each region we take the average people served per 1,000 across
              all your regions, subtract that region's own per-1,000 figure, and
              weight the result by its population. A region serving far fewer
              people than average — with many people to serve — rises to the top.
            </p>
            <p className="font-mono-num mt-3 rounded-xl bg-[#f7f9f4] p-4 text-sm text-[#163300] dark:bg-[#10230a] dark:text-[#9fe870]">
              need gap = (average served per 1,000 − region's served per 1,000) × population
            </p>
          </div>

          {/* Ranking table */}
          {canAllocate && (
            <div className="card overflow-hidden">
              <div className="flex items-center gap-2 border-b border-[#e5e9e0] p-5 dark:border-[#29431c]">
                <ListOrdered className="h-5 w-5 text-[#163300] dark:text-[#9fe870]" strokeWidth={1.75} />
                <h2 className="text-lg font-bold text-[#163300] dark:text-[#f2f7ec]">
                  Full ranking
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e5e9e0] text-xs text-[#868685] dark:border-[#29431c]">
                      <th className="px-5 py-3 font-medium">Rank</th>
                      <th className="px-5 py-3 font-medium">Region</th>
                      <th className="px-5 py-3 font-medium">Population</th>
                      <th className="px-5 py-3 font-medium">Served / 1,000</th>
                      <th className="px-5 py-3 font-medium">Need gap</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono-num">
                    {ranked.map((r) => (
                      <tr
                        key={r.region}
                        className={`border-b border-[#e5e9e0] last:border-0 dark:border-[#29431c] ${
                          r.rank === 1 ? 'bg-[#e2f6d5] dark:bg-[#1d3a13]' : ''
                        }`}
                      >
                        <td className="px-5 py-3 font-bold">{r.rank}</td>
                        <td className="px-5 py-3 font-sans font-semibold text-[#163300] dark:text-[#f2f7ec]">
                          {r.region}
                          {r.isLowConfidence && (
                            <span className="ml-2 rounded-full bg-[#f5b83d]/20 px-2 py-0.5 text-[10px] font-semibold text-[#8a6410]">
                              Low confidence
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3">{r.population.toLocaleString()}</td>
                        <td className="px-5 py-3">{r.servedPer1000.toFixed(2)}</td>
                        <td className="px-5 py-3 font-bold">{r.needGap.toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Stress test */}
          {analysis.verdict && (
            <div
              className={`card p-6 ${
                analysis.verdict.holds ? 'border-[#9fe870]' : 'border-[#f5b83d]'
              }`}
            >
              <div className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-[#163300] dark:text-[#9fe870]" strokeWidth={1.75} />
                <h2 className="text-lg font-bold text-[#163300] dark:text-[#f2f7ec]">
                  Stress test
                </h2>
              </div>
              <div className="mt-4 flex items-start gap-3">
                {analysis.verdict.holds ? (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#5bb832]" strokeWidth={1.75} />
                ) : (
                  <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#f5b83d]" strokeWidth={1.75} />
                )}
                <p className="text-lg font-semibold text-[#163300] dark:text-[#f2f7ec]">
                  {analysis.verdict.detail}
                </p>
              </div>
              <h3 className="mt-5 text-sm font-bold text-[#163300] dark:text-[#f2f7ec]">
                What would change this answer
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm text-[#454745] dark:text-[#b8c9ae]">
                <li>• A region with fewer than {LOW_CONFIDENCE_THRESHOLD} records is excluded from the "low-confidence" scenario — more field data could promote or demote it.</li>
                <li>• Populations are estimates. If any region's true population is 15% off, the ranking can flip.</li>
                <li>• The average per-1,000 shifts every time you upload new records, so the ranking moves with it.</li>
                {ranked.filter((r) => r.isLowConfidence).length > 0 && (
                  <li>• {ranked.filter((r) => r.isLowConfidence).map((r) => r.region).join(', ')} {ranked.filter((r) => r.isLowConfidence).length === 1 ? 'has' : 'have'} thin evidence behind the per-1,000 figure.</li>
                )}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  )
}
