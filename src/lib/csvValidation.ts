export type DateFormat = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY'
export type UploadKind = 'records' | 'regions'

export interface RecordColumnMapping {
  region: string
  service_date: string
  beneficiaries: string
  service_type: string
  cost: string
}

export interface RegionColumnMapping {
  name: string
  lat: string
  lng: string
  population: string
  population_source: string
  population_date: string
}

export interface ValidRecordRow {
  rowNumber: number
  region: string
  service_date: string
  beneficiaries: number
  service_type: string | null
  cost: number | null
}

export interface ValidRegionRow {
  rowNumber: number
  name: string
  lat: number | null
  lng: number | null
  population: number | null
  population_source: string | null
  population_date: string | null
}

export interface RejectedRowItem {
  rowNumber: number
  raw: Record<string, string>
  reason: string
}

export interface ValidationResult<T> {
  valid: T[]
  rejected: RejectedRowItem[]
  duplicateRowNumbers: number[]
  totalRows: number
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

export function validateCsvFile(file: File): string | null {
  const isCsvExtension = file.name.toLowerCase().endsWith('.csv')
  const isCsvMime =
    file.type === '' ||
    file.type === 'text/csv' ||
    file.type === 'application/vnd.ms-excel' ||
    file.type === 'text/plain'

  if (!isCsvExtension && !isCsvMime) {
    return 'Only .csv files are supported.'
  }

  if (!isCsvExtension) {
    return 'File must have a .csv extension.'
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File exceeds the 5 MB maximum size limit.'
  }

  if (file.size === 0) {
    return 'The selected CSV file is empty.'
  }

  return null
}

export function normalizeRegionName(value: string): string {
  const collapsed = value.trim().replace(/\s+/g, ' ')
  if (!collapsed) return ''
  return collapsed
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export function parseStrictDate(
  rawValue: string,
  format: DateFormat
): { iso: string | null; error?: string } {
  const trimmed = rawValue.trim()
  if (!trimmed) {
    return { iso: null, error: 'date is empty' }
  }

  let year: number
  let month: number
  let day: number

  if (format === 'YYYY-MM-DD') {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed)
    if (!match) {
      return {
        iso: null,
        error: `date '${trimmed}' does not match YYYY-MM-DD`,
      }
    }
    year = Number(match[1])
    month = Number(match[2])
    day = Number(match[3])
  } else if (format === 'DD/MM/YYYY') {
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed)
    if (!match) {
      return {
        iso: null,
        error: `date '${trimmed}' does not match DD/MM/YYYY`,
      }
    }
    day = Number(match[1])
    month = Number(match[2])
    year = Number(match[3])
  } else {
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed)
    if (!match) {
      return {
        iso: null,
        error: `date '${trimmed}' does not match MM/DD/YYYY`,
      }
    }
    month = Number(match[1])
    day = Number(match[2])
    year = Number(match[3])
  }

  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return {
      iso: null,
      error: `date '${trimmed}' is not a valid date`,
    }
  }

  const probe = new Date(Date.UTC(year, month - 1, day))
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return {
      iso: null,
      error: `date '${trimmed}' is not a valid date`,
    }
  }

  const mm = String(month).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return { iso: `${year}-${mm}-${dd}` }
}

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_-]+/g, ' ')
}

function findMatchingHeader(headers: string[], candidates: string[]): string {
  const normalized = headers.map((h) => ({ raw: h, norm: normalizeHeader(h) }))

  for (const candidate of candidates) {
    const exact = normalized.find((h) => h.norm === candidate)
    if (exact) return exact.raw
  }

  for (const candidate of candidates) {
    const partial = normalized.find((h) => h.norm.includes(candidate))
    if (partial) return partial.raw
  }

  return ''
}

export function guessRecordColumnMapping(headers: string[]): RecordColumnMapping {
  return {
    region: findMatchingHeader(headers, [
      'region',
      'district',
      'area',
      'zone',
      'county',
      'municipality',
      'location',
    ]),
    service_date: findMatchingHeader(headers, [
      'service date',
      'date',
      'served at',
      'visit date',
    ]),
    beneficiaries: findMatchingHeader(headers, [
      'beneficiaries',
      'people served',
      'served',
      'count',
      'clients',
      'participants',
    ]),
    service_type: findMatchingHeader(headers, [
      'service type',
      'program',
      'service',
      'category',
      'intervention',
    ]),
    cost: findMatchingHeader(headers, [
      'cost',
      'amount',
      'spend',
      'expense',
      'budget',
    ]),
  }
}

export function guessRegionColumnMapping(headers: string[]): RegionColumnMapping {
  return {
    name: findMatchingHeader(headers, [
      'name',
      'region',
      'district',
      'area',
      'location',
    ]),
    lat: findMatchingHeader(headers, ['lat', 'latitude']),
    lng: findMatchingHeader(headers, ['lng', 'lon', 'long', 'longitude']),
    population: findMatchingHeader(headers, ['population', 'pop']),
    population_source: findMatchingHeader(headers, [
      'population source',
      'source',
      'census source',
    ]),
    population_date: findMatchingHeader(headers, [
      'population date',
      'pop date',
      'census date',
      'date',
    ]),
  }
}

function parseWholeNumber(raw: string): number | null {
  const trimmed = raw.trim()
  if (!/^-?\d+$/.test(trimmed)) return null
  return Number(trimmed)
}

function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : null
}

export function validateRecordRows(
  rows: Array<{ rowNumber: number; raw: Record<string, string> }>,
  mapping: RecordColumnMapping,
  dateFormat: DateFormat
): ValidationResult<ValidRecordRow> {
  const valid: ValidRecordRow[] = []
  const rejected: RejectedRowItem[] = []
  const seenKeys = new Set<string>()
  const duplicateRowNumbers: number[] = []

  for (const { rowNumber, raw } of rows) {
    const errors: string[] = []

    const rawRegion = mapping.region ? (raw[mapping.region] ?? '') : ''
    const region = normalizeRegionName(rawRegion)
    if (!region) {
      errors.push('region is empty')
    }

    const rawDate = mapping.service_date ? (raw[mapping.service_date] ?? '') : ''
    const dateResult = parseStrictDate(rawDate, dateFormat)
    if (!dateResult.iso) {
      errors.push(dateResult.error ?? 'invalid date')
    }

    const rawBeneficiaries = mapping.beneficiaries
      ? (raw[mapping.beneficiaries] ?? '')
      : ''
    const trimmedBeneficiaries = rawBeneficiaries.trim()
    const beneficiaries = parseWholeNumber(trimmedBeneficiaries)
    if (
      trimmedBeneficiaries === '' ||
      beneficiaries === null ||
      beneficiaries < 0
    ) {
      errors.push(
        `beneficiaries '${trimmedBeneficiaries}' must be a whole number of 0 or more`
      )
    }

    let cost: number | null = null
    if (mapping.cost) {
      const rawCost = (raw[mapping.cost] ?? '').trim()
      if (rawCost !== '') {
        const parsedCost = parseFiniteNumber(rawCost)
        if (parsedCost === null || parsedCost < 0) {
          errors.push(`cost '${rawCost}' must be a number of 0 or more`)
        } else {
          cost = parsedCost
        }
      }
    }

    const serviceType = mapping.service_type
      ? (raw[mapping.service_type] ?? '').trim() || null
      : null

    if (errors.length > 0) {
      rejected.push({
        rowNumber,
        raw,
        reason: `Row ${rowNumber}: ${errors.join('; ')}`,
      })
      continue
    }

    const validRow: ValidRecordRow = {
      rowNumber,
      region,
      service_date: dateResult.iso!,
      beneficiaries: beneficiaries!,
      service_type: serviceType,
      cost,
    }

    const dedupeKey = [
      validRow.region.toLowerCase(),
      validRow.service_date,
      validRow.beneficiaries,
      (validRow.service_type ?? '').toLowerCase(),
      validRow.cost ?? '',
    ].join('|')

    if (seenKeys.has(dedupeKey)) {
      duplicateRowNumbers.push(rowNumber)
    } else {
      seenKeys.add(dedupeKey)
    }

    valid.push(validRow)
  }

  return {
    valid,
    rejected,
    duplicateRowNumbers,
    totalRows: rows.length,
  }
}

export function validateRegionRows(
  rows: Array<{ rowNumber: number; raw: Record<string, string> }>,
  mapping: RegionColumnMapping,
  dateFormat: DateFormat
): ValidationResult<ValidRegionRow> {
  const valid: ValidRegionRow[] = []
  const rejected: RejectedRowItem[] = []
  const seenNames = new Set<string>()
  const duplicateRowNumbers: number[] = []

  for (const { rowNumber, raw } of rows) {
    const errors: string[] = []

    const rawName = mapping.name ? (raw[mapping.name] ?? '') : ''
    const name = normalizeRegionName(rawName)
    if (!name) {
      errors.push('region name is empty')
    }

    let lat: number | null = null
    if (mapping.lat) {
      const rawLat = (raw[mapping.lat] ?? '').trim()
      if (rawLat !== '') {
        const parsedLat = parseFiniteNumber(rawLat)
        if (parsedLat === null || parsedLat < -90 || parsedLat > 90) {
          errors.push(`lat '${rawLat}' must be between -90 and 90`)
        } else {
          lat = parsedLat
        }
      }
    }

    let lng: number | null = null
    if (mapping.lng) {
      const rawLng = (raw[mapping.lng] ?? '').trim()
      if (rawLng !== '') {
        const parsedLng = parseFiniteNumber(rawLng)
        if (parsedLng === null || parsedLng < -180 || parsedLng > 180) {
          errors.push(`lng '${rawLng}' must be between -180 and 180`)
        } else {
          lng = parsedLng
        }
      }
    }

    let population: number | null = null
    if (mapping.population) {
      const rawPop = (raw[mapping.population] ?? '').trim()
      if (rawPop !== '') {
        const parsedPop = parseWholeNumber(rawPop)
        if (parsedPop === null || parsedPop <= 0) {
          errors.push(`population '${rawPop}' must be a whole number above 0`)
        } else {
          population = parsedPop
        }
      }
    }

    let populationDate: string | null = null
    if (mapping.population_date) {
      const rawPopDate = (raw[mapping.population_date] ?? '').trim()
      if (rawPopDate !== '') {
        const parsedDate = parseStrictDate(rawPopDate, dateFormat)
        if (!parsedDate.iso) {
          errors.push(parsedDate.error ?? 'invalid population_date')
        } else {
          populationDate = parsedDate.iso
        }
      }
    }

    const populationSource = mapping.population_source
      ? (raw[mapping.population_source] ?? '').trim() || null
      : null

    if (errors.length > 0) {
      rejected.push({
        rowNumber,
        raw,
        reason: `Row ${rowNumber}: ${errors.join('; ')}`,
      })
      continue
    }

    const key = name.toLowerCase()
    if (seenNames.has(key)) {
      duplicateRowNumbers.push(rowNumber)
    } else {
      seenNames.add(key)
    }

    valid.push({
      rowNumber,
      name,
      lat,
      lng,
      population,
      population_source: populationSource,
      population_date: populationDate,
    })
  }

  return {
    valid,
    rejected,
    duplicateRowNumbers,
    totalRows: rows.length,
  }
}

export interface SuggestedFix {
  header: string
  suggestedValue: string
  label: string
}

export function suggestFixForRecordRow(
  raw: Record<string, string>,
  mapping: RecordColumnMapping,
  dateFormat: DateFormat
): SuggestedFix | null {
  if (mapping.service_date) {
    const rawDate = (raw[mapping.service_date] ?? '').trim()
    if (rawDate && !parseStrictDate(rawDate, dateFormat).iso) {
      if (dateFormat === 'YYYY-MM-DD') {
        const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(rawDate)
        if (m) {
          const y = Number(m[1])
          const mo = Math.min(12, Math.max(1, Number(m[2])))
          const maxDay = new Date(Date.UTC(y, mo, 0)).getUTCDate()
          const d = Math.min(maxDay, Math.max(1, Number(m[3])))
          const fixed = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
          return {
            header: mapping.service_date,
            suggestedValue: fixed,
            label: `Use ${fixed}`,
          }
        }
      }
    }
  }

  if (mapping.beneficiaries) {
    const rawBen = (raw[mapping.beneficiaries] ?? '').trim()
    if (/^-\d+$/.test(rawBen)) {
      const fixed = rawBen.slice(1)
      return {
        header: mapping.beneficiaries,
        suggestedValue: fixed,
        label: `Change ${rawBen} to ${fixed}`,
      }
    }
  }

  if (mapping.cost) {
    const rawCost = (raw[mapping.cost] ?? '').trim()
    if (/^-\d+(\.\d+)?$/.test(rawCost)) {
      const fixed = rawCost.slice(1)
      return {
        header: mapping.cost,
        suggestedValue: fixed,
        label: `Change ${rawCost} to ${fixed}`,
      }
    }
  }

  return null
}
