import { describe, expect, it } from 'vitest'
import {
  guessRecordColumnMapping,
  guessRegionColumnMapping,
  normalizeRegionName,
  parseStrictDate,
  validateRecordRows,
  validateRegionRows,
} from './csvValidation'

describe('parseStrictDate', () => {
  it('parses valid YYYY-MM-DD, DD/MM/YYYY, and MM/DD/YYYY dates', () => {
    expect(parseStrictDate('2026-03-15', 'YYYY-MM-DD')).toEqual({
      iso: '2026-03-15',
    })
    expect(parseStrictDate('15/03/2026', 'DD/MM/YYYY')).toEqual({
      iso: '2026-03-15',
    })
    expect(parseStrictDate('03/15/2026', 'MM/DD/YYYY')).toEqual({
      iso: '2026-03-15',
    })
  })

  it('rejects impossible calendar dates such as 31/02/2026 and non-leap 29/02/2025', () => {
    const feb31 = parseStrictDate('31/02/2026', 'DD/MM/YYYY')
    expect(feb31.iso).toBeNull()
    expect(feb31.error).toBe("date '31/02/2026' is not a valid date")

    const nonLeap = parseStrictDate('29/02/2025', 'DD/MM/YYYY')
    expect(nonLeap.iso).toBeNull()

    const leap = parseStrictDate('29/02/2024', 'DD/MM/YYYY')
    expect(leap.iso).toBe('2024-02-29')
  })

  it('rejects empty or format-mismatched dates', () => {
    expect(parseStrictDate('', 'YYYY-MM-DD').iso).toBeNull()
    expect(parseStrictDate('2026/03/15', 'YYYY-MM-DD').iso).toBeNull()
  })
})

describe('normalizeRegionName', () => {
  it('trims whitespace, collapses internal spaces, and title-cases words', () => {
    expect(normalizeRegionName('  north   valley  ')).toBe('North Valley')
    expect(normalizeRegionName('EASTWARD')).toBe('Eastward')
    expect(normalizeRegionName('   ')).toBe('')
  })
})

describe('column mapping guesses', () => {
  it('guesses program record headers by similarity', () => {
    const mapping = guessRecordColumnMapping([
      'District',
      'Service Date',
      'People Served',
      'Program',
      'Amount',
    ])
    expect(mapping).toEqual({
      region: 'District',
      service_date: 'Service Date',
      beneficiaries: 'People Served',
      service_type: 'Program',
      cost: 'Amount',
    })
  })

  it('guesses region headers by similarity', () => {
    const mapping = guessRegionColumnMapping([
      'Area',
      'Latitude',
      'Longitude',
      'Population',
      'Source',
      'Pop Date',
    ])
    expect(mapping).toEqual({
      name: 'Area',
      lat: 'Latitude',
      lng: 'Longitude',
      population: 'Population',
      population_source: 'Source',
      population_date: 'Pop Date',
    })
  })
})

describe('validateRecordRows', () => {
  const mapping = {
    region: 'region',
    service_date: 'date',
    beneficiaries: 'beneficiaries',
    service_type: 'service_type',
    cost: 'cost',
  }

  it('produces specific row-numbered rejection reasons', () => {
    const result = validateRecordRows(
      [
        {
          rowNumber: 14,
          raw: {
            region: 'North Valley',
            date: '31/02/2026',
            beneficiaries: '12',
            service_type: 'Clinic',
            cost: '100',
          },
        },
        {
          rowNumber: 22,
          raw: {
            region: 'South Ridge',
            date: '10/01/2026',
            beneficiaries: '-5',
            service_type: 'Clinic',
            cost: '100',
          },
        },
        {
          rowNumber: 31,
          raw: {
            region: '   ',
            date: '10/01/2026',
            beneficiaries: '10',
            service_type: 'Clinic',
            cost: '50',
          },
        },
      ],
      mapping,
      'DD/MM/YYYY'
    )

    expect(result.valid).toHaveLength(0)
    expect(result.rejected[0].reason).toBe(
      "Row 14: date '31/02/2026' is not a valid date"
    )
    expect(result.rejected[1].reason).toBe(
      "Row 22: beneficiaries '-5' must be a whole number of 0 or more"
    )
    expect(result.rejected[2].reason).toBe('Row 31: region is empty')
  })

  it('normalizes regions and flags likely duplicates', () => {
    const result = validateRecordRows(
      [
        {
          rowNumber: 1,
          raw: {
            region: '  north   valley ',
            date: '2026-01-15',
            beneficiaries: '40',
            service_type: 'Nutrition',
            cost: '250.50',
          },
        },
        {
          rowNumber: 2,
          raw: {
            region: 'NORTH VALLEY',
            date: '2026-01-15',
            beneficiaries: '40',
            service_type: 'Nutrition',
            cost: '250.50',
          },
        },
      ],
      mapping,
      'YYYY-MM-DD'
    )

    expect(result.valid).toHaveLength(2)
    expect(result.valid[0].region).toBe('North Valley')
    expect(result.duplicateRowNumbers).toEqual([2])
  })
})

describe('validateRegionRows', () => {
  const mapping = {
    name: 'name',
    lat: 'lat',
    lng: 'lng',
    population: 'population',
    population_source: 'population_source',
    population_date: 'population_date',
  }

  it('validates lat/lng bounds and population > 0, while allowing blank population', () => {
    const result = validateRegionRows(
      [
        {
          rowNumber: 1,
          raw: {
            name: 'North Valley',
            lat: '12.34',
            lng: '45.67',
            population: '',
            population_source: '',
            population_date: '',
          },
        },
        {
          rowNumber: 2,
          raw: {
            name: 'Bad Lat',
            lat: '95',
            lng: '200',
            population: '0',
            population_source: 'Census',
            population_date: '2024-01-01',
          },
        },
      ],
      mapping,
      'YYYY-MM-DD'
    )

    expect(result.valid).toHaveLength(1)
    expect(result.valid[0].population).toBeNull()
    expect(result.rejected).toHaveLength(1)
    expect(result.rejected[0].reason).toContain('lat')
    expect(result.rejected[0].reason).toContain('lng')
    expect(result.rejected[0].reason).toContain('population')
  })
})
