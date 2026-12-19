export const SAMPLE_REGIONS_CSV = [
  'name,lat,lng,population,population_source,population_date',
  'North Valley,-1.2864,36.8172,42500,National Census,2024-06-01',
  'South Ridge,-1.3521,36.7824,31800,National Census,2024-06-01',
  'Eastward,-1.2647,36.8901,27400,District Survey,2025-01-15',
  'West Ridge,-1.2981,36.7315,19600,National Census,2024-06-01',
  'Riverbend,-1.3195,36.8442,35200,National Census,2024-06-01',
  'Highland,-1.2218,36.8054,15900,District Survey,2025-01-15',
  'Kibera Annex,-1.3127,36.7885,54000,NGO Baseline,2025-03-10',
  'Mombasa Road,-1.3342,36.8761,22300,National Census,2024-06-01',
  'Lakeside,-1.2491,36.7548,,,',
  'Cedar Plains,-1.3688,36.8219,,,',
].join('\n')

// Illustrative demo dataset, built to show the product's honesty rather than a
// polished result:
//  - May 2026 has no records at all -> chart shows a real gap, never a zero.
//  - Kibera Annex (pop 54,000) gets only two tiny visits -> clearly underserved.
//  - Lakeside and Cedar Plains have no population figures -> grey "No data".
//  - A handful of rows are rejected with a named reason, so the Data Trust
//    Score lands in the amber "use with care" band rather than a confident
//    all-green picture.
function buildSampleRecordsCsv(): string {
  const header = 'region,service_date,beneficiaries,service_type,cost'
  const regions = [
    'North Valley',
    '  north   valley ',
    'South Ridge',
    'EASTWARD',
    'west  ridge',
    'Riverbend',
    'Highland',
    'Mombasa Road',
    'Lakeside',
  ]
  const services = [
    'Mobile Clinic',
    'Nutrition Support',
    'Clean Water',
    'Maternal Care',
    'Vaccination',
  ]
  // May (05) is deliberately omitted so charts show a missing-period gap.
  const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-06', '2026-07']

  const rows: string[] = [header]
  let idx = 0

  for (const month of months) {
    for (let i = 0; i < 6 - (month === '2026-01' ? 1 : 0) - (month === '2026-03' ? 1 : 0); i++) {
      idx++
      const day = String(((idx * 3) % 27) + 1).padStart(2, '0')
      const region = regions[idx % regions.length]
      const service = services[idx % services.length]
      const beneficiaries = 18 + ((idx * 7) % 62)
      const cost = 180 + ((idx * 35) % 920)
      rows.push(`${region},${month}-${day},${beneficiaries},${service},${cost}`)
    }
  }

  // Only 2 small outreach visits for Kibera Annex (pop 54,000) -> clearly underserved
  rows.push('Kibera Annex,2026-02-12,18,Mobile Clinic,240')
  rows.push('Kibera Annex,2026-06-19,14,Clean Water,160')

  // Deliberate messy / invalid rows, each with a specific named reason:
  rows.push('North Valley,2026-02-30,24,Mobile Clinic,310') // invalid calendar date
  rows.push('South Ridge,2026-03-14,-5,Nutrition Support,220') // negative beneficiaries
  rows.push(',2026-04-12,18,Clean Water,150') // blank region
  rows.push('Eastward,2026-13-05,30,Maternal Care,400') // impossible month
  rows.push('Riverbend,2026-06-18,22,Vaccination,-95') // negative cost
  rows.push('Kibera Annex,2026-02-12,18,Mobile Clinic,240') // exact duplicate of an earlier visit
  rows.push('Highland,2026-04-08,forty,Clean Water,300') // non-numeric beneficiary count
  rows.push('Lakeside,12/03/2026,21,Mobile Clinic,280') // ambiguous date format
  rows.push('South Ridge,2026-06-02,15,Mobile Clinic,n/a') // non-numeric cost

  return rows.join('\n')
}

export const SAMPLE_RECORDS_CSV = buildSampleRecordsCsv()
