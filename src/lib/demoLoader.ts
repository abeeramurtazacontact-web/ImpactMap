import Papa from 'papaparse'
import { SAMPLE_RECORDS_CSV, SAMPLE_REGIONS_CSV } from '../data/sampleCsvs'
import {
  guessRecordColumnMapping,
  guessRegionColumnMapping,
  validateRecordRows,
  validateRegionRows,
} from './csvValidation'
import { supabase } from './supabase'

function parseRows(csvText: string) {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  })
  const headers = (result.meta.fields ?? []).filter((h) => h.length > 0)
  const rows = result.data.map((raw, idx) => ({
    rowNumber: idx + 1,
    raw,
  }))
  return { headers, rows }
}

export async function loadSampleDemoDataset(userId: string): Promise<void> {
  // 1. Import Regions sample
  const parsedRegions = parseRows(SAMPLE_REGIONS_CSV)
  const regionMap = guessRegionColumnMapping(parsedRegions.headers)
  const regionVal = validateRegionRows(parsedRegions.rows, regionMap, 'YYYY-MM-DD')

  let regionUploadId: string | null = null
  let recordUploadId: string | null = null

  try {
    const { data: regUpload, error: regUploadErr } = await supabase
      .from('uploads')
      .insert({
        filename: 'demo_regions.csv',
        kind: 'regions',
        total_rows: regionVal.totalRows,
        valid_rows: regionVal.valid.length,
        rejected_rows: regionVal.rejected.length,
      })
      .select('id')
      .single()

    if (regUploadErr || !regUpload) {
      throw new Error(regUploadErr?.message ?? 'Failed to create demo regions upload.')
    }
    regionUploadId = regUpload.id

    const { error: regInsertErr } = await supabase.from('regions').upsert(
      regionVal.valid.map((r) => ({
        user_id: userId,
        upload_id: regionUploadId!,
        name: r.name,
        lat: r.lat,
        lng: r.lng,
        population: r.population,
        population_source: r.population_source,
        population_date: r.population_date,
      })),
      { onConflict: 'user_id,name' }
    )
    if (regInsertErr) throw new Error(regInsertErr.message)

    // 2. Import Program Records sample
    const parsedRecords = parseRows(SAMPLE_RECORDS_CSV)
    const recordMap = guessRecordColumnMapping(parsedRecords.headers)
    const recordVal = validateRecordRows(parsedRecords.rows, recordMap, 'YYYY-MM-DD')

    const { data: recUpload, error: recUploadErr } = await supabase
      .from('uploads')
      .insert({
        filename: 'demo_program_records.csv',
        kind: 'records',
        total_rows: recordVal.totalRows,
        valid_rows: recordVal.valid.length,
        rejected_rows: recordVal.rejected.length,
      })
      .select('id')
      .single()

    if (recUploadErr || !recUpload) {
      throw new Error(recUploadErr?.message ?? 'Failed to create demo records upload.')
    }
    recordUploadId = recUpload.id

    const { error: recInsertErr } = await supabase.from('records').insert(
      recordVal.valid.map((r) => ({
        upload_id: recordUploadId!,
        region: r.region,
        service_date: r.service_date,
        beneficiaries: r.beneficiaries,
        service_type: r.service_type,
        cost: r.cost,
      }))
    )
    if (recInsertErr) throw new Error(recInsertErr.message)

    if (recordVal.rejected.length > 0) {
      const { error: rejErr } = await supabase.from('rejected_rows').insert(
        recordVal.rejected.map((r) => ({
          upload_id: recordUploadId!,
          row_number: r.rowNumber,
          raw: r.raw,
          reason: r.reason,
        }))
      )
      if (rejErr) throw new Error(rejErr.message)
    }
  } catch (err) {
    if (recordUploadId) {
      await supabase.from('uploads').delete().eq('id', recordUploadId)
    }
    if (regionUploadId) {
      await supabase.from('uploads').delete().eq('id', regionUploadId)
    }
    throw err
  }
}
