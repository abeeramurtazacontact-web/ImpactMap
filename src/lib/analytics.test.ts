import { describe, expect, it } from 'vitest'
import {
  buildCoverageScale,
  buildMonthlySeriesWithGaps,
  computeDataTrust,
  computeHeroInsight,
  computeMomComparison,
  computeQoqComparison,
  computeServiceTypeCosts,
  computeTrustScore,
  getCoverageColor,
  NO_DATA_COLOR,
} from './analytics'

describe('computeDataTrust', () => {
  it('returns green when completeness >= 90% and records >= 30', () => {
    const result = computeDataTrust({
      validRows: 412,
      totalRows: 450,
      recordCount: 412,
      lastDate: '2026-11-30',
    })
    expect(result.level).toBe('green')
    expect(result.label).toBe('Based on 412 of 450 rows - data through 30 Nov 2026')
    expect(result.completenessPct).toBe(91.6)
  })

  it('returns amber when completeness is between 70% and 90% or records between 10 and 29', () => {
    const lowPct = computeDataTrust({
      validRows: 80,
      totalRows: 100,
      recordCount: 80,
      lastDate: '2026-10-15',
    })
    expect(lowPct.level).toBe('amber')

    const lowCount = computeDataTrust({
      validRows: 20,
      totalRows: 20,
      recordCount: 20,
      lastDate: '2026-10-15',
    })
    expect(lowCount.level).toBe('amber')
  })

  it('returns red when completeness < 70%, records < 10, or totalRows is 0', () => {
    expect(
      computeDataTrust({
        validRows: 60,
        totalRows: 100,
        recordCount: 60,
        lastDate: '2026-10-15',
      }).level
    ).toBe('red')

    expect(
      computeDataTrust({
        validRows: 9,
        totalRows: 9,
        recordCount: 9,
        lastDate: '2026-10-15',
      }).level
    ).toBe('red')

    const empty = computeDataTrust({
      validRows: 0,
      totalRows: 0,
      recordCount: 0,
      lastDate: null,
    })
    expect(empty.level).toBe('red')
    expect(empty.completenessPct).toBe(0)
  })
})

describe('buildMonthlySeriesWithGaps', () => {
  it('inserts null gap points for missing months instead of zeros', () => {
    const series = buildMonthlySeriesWithGaps([
      {
        month: '2026-01-01',
        total_beneficiaries: 100,
        record_count: 5,
        total_cost: 500,
        cost_per_beneficiary: 5,
      },
      {
        month: '2026-03-01',
        total_beneficiaries: 150,
        record_count: 7,
        total_cost: 600,
        cost_per_beneficiary: 4,
      },
    ])

    expect(series).toHaveLength(3)
    expect(series[1]).toMatchObject({
      month: '2026-02-01',
      total_beneficiaries: null,
      isGap: true,
    })
  })
})

describe('period comparisons', () => {
  it('returns null percentChange when previous month is a gap', () => {
    const series = buildMonthlySeriesWithGaps([
      {
        month: '2026-01-01',
        total_beneficiaries: 100,
        record_count: 5,
        total_cost: null,
        cost_per_beneficiary: null,
      },
      {
        month: '2026-03-01',
        total_beneficiaries: 150,
        record_count: 6,
        total_cost: null,
        cost_per_beneficiary: null,
      },
    ])
    const mom = computeMomComparison(series)
    expect(mom.currentValue).toBe(150)
    expect(mom.percentChange).toBeNull()
  })

  it('computes MoM and QoQ percent change when adjacent periods exist', () => {
    const series = buildMonthlySeriesWithGaps([
      { month: '2026-01-01', total_beneficiaries: 100, record_count: 3, total_cost: null, cost_per_beneficiary: null },
      { month: '2026-02-01', total_beneficiaries: 100, record_count: 3, total_cost: null, cost_per_beneficiary: null },
      { month: '2026-03-01', total_beneficiaries: 100, record_count: 3, total_cost: null, cost_per_beneficiary: null },
      { month: '2026-04-01', total_beneficiaries: 150, record_count: 3, total_cost: null, cost_per_beneficiary: null },
      { month: '2026-05-01', total_beneficiaries: 150, record_count: 3, total_cost: null, cost_per_beneficiary: null },
      { month: '2026-06-01', total_beneficiaries: 180, record_count: 3, total_cost: null, cost_per_beneficiary: null },
    ])
    expect(computeMomComparison(series).percentChange).toBe(20)
    expect(computeQoqComparison(series).percentChange).toBe(60)
  })
})

describe('computeServiceTypeCosts & coverage scale', () => {
  it('computes lowest cost per beneficiary and handles missing cost', () => {
    expect(
      computeServiceTypeCosts([
        { service_type: 'Clinic', beneficiaries: 10, cost: null },
      ])
    ).toEqual([])

    const costs = computeServiceTypeCosts([
      { service_type: 'Clinic', beneficiaries: 10, cost: 200 },
      { service_type: 'Water', beneficiaries: 50, cost: 250 },
    ])
    expect(costs[0].serviceType).toBe('Water')
    expect(costs[0].costPerBeneficiary).toBe(5)
  })

  it('returns grey No data color when population or records are missing', () => {
    const scale = buildCoverageScale([
      {
        region: 'A',
        lat: 0,
        lng: 0,
        beneficiaries_served: 100,
        population: 1000,
        served_per_1000: 100,
        record_count: 5,
        population_source: 'Census',
        population_date: '2024-01-01',
      },
    ])

    expect(
      getCoverageColor({ served_per_1000: null, record_count: 5 }, scale)
    ).toBe(NO_DATA_COLOR)
    expect(
      getCoverageColor({ served_per_1000: 0, record_count: 0 }, scale)
    ).toBe(NO_DATA_COLOR)
  })
})

describe('computeTrustScore & computeHeroInsight', () => {
  it('computes a 0-100 trust score and plain-language insight', () => {
    const score = computeTrustScore({
      validRows: 90,
      totalRows: 100,
      recordCount: 60,
      regionsWithCoverage: 8,
      totalRegions: 10,
    })
    expect(score.score).toBe(90)
    expect(score.level).toBe('green')

    const insight = computeHeroInsight([
      {
        region: 'North Valley',
        lat: 0,
        lng: 0,
        beneficiaries_served: 500,
        population: 10000,
        served_per_1000: 50,
        record_count: 10,
        population_source: null,
        population_date: null,
      },
      {
        region: 'Kibera Annex',
        lat: 0,
        lng: 0,
        beneficiaries_served: 50,
        population: 10000,
        served_per_1000: 5,
        record_count: 2,
        population_source: null,
        population_date: null,
      },
    ])
    expect(insight).toContain('Kibera Annex')
    expect(insight).toContain('fewer people per 1,000')
  })
})
