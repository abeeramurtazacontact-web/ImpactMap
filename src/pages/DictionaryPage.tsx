const RECORD_COLUMNS = [
  {
    name: 'region',
    required: 'Required',
    rule: 'Non-empty text. Trimmed, extra internal spaces collapsed, and normalized to title case.',
  },
  {
    name: 'service_date',
    required: 'Required',
    rule: 'Valid calendar date matching your chosen format (YYYY-MM-DD, DD/MM/YYYY, or MM/DD/YYYY). Impossible dates like 31/02/2026 are rejected.',
  },
  {
    name: 'beneficiaries',
    required: 'Required',
    rule: 'Whole integer >= 0. Negative numbers or decimals are rejected.',
  },
  {
    name: 'service_type',
    required: 'Optional',
    rule: 'Program or service category (e.g., Mobile Clinic, Clean Water). Used to compare cost per beneficiary.',
  },
  {
    name: 'cost',
    required: 'Optional',
    rule: 'Numeric value >= 0. Blank cells stay empty (never treated as $0) so missing cost data is not averaged in.',
  },
]

const REGION_COLUMNS = [
  {
    name: 'name',
    required: 'Required',
    rule: 'Unique region name per organization. Matched to program records case-insensitively.',
  },
  {
    name: 'lat / lng',
    required: 'Optional',
    rule: 'Latitude (-90 to 90) and longitude (-180 to 180) used to place glowing markers on the coverage map.',
  },
  {
    name: 'population',
    required: 'Optional',
    rule: 'Whole integer > 0. Blank values stay empty; regions without population show as "No data" rather than 0 coverage.',
  },
  {
    name: 'population_source',
    required: 'Optional',
    rule: 'Citation for the population figure (e.g., National Census, District Survey).',
  },
  {
    name: 'population_date',
    required: 'Optional',
    rule: 'Date of the population estimate, validated against the selected date format.',
  },
]

const METRICS = [
  {
    name: 'Total beneficiaries & monthly trend',
    formula: 'SUM(beneficiaries) grouped by month',
    notes:
      'Months with no uploaded records are kept as hatched gaps in the chart and listed explicitly—never zero-filled.',
  },
  {
    name: 'Month-over-month & 3-month comparison',
    formula: '((Current period - Previous period) / Previous period) * 100',
    notes:
      'Computed only when the immediately preceding period has data and is greater than 0. Otherwise shown as "No prior period".',
  },
  {
    name: 'Served per 1,000 people',
    formula: '(SUM(beneficiaries) / population) * 1,000',
    notes:
      'Requires both valid records and a positive population count. Compares services delivered with population size; does not measure need, quality, or unique individuals.',
  },
  {
    name: 'Cost per beneficiary',
    formula: 'SUM(cost) / SUM(beneficiaries) per service_type',
    notes:
      'Calculated only across rows where cost is provided and beneficiaries > 0. Shows "cost not provided" when no cost figures exist.',
  },
  {
    name: 'Data completeness % & Data Trust Score',
    formula: '(SUM(valid_rows) / SUM(total_rows)) * 100',
    notes:
      'Trust badges are Green (>= 90% valid and >= 30 records), Amber (< 90% valid or < 30 records), and Red (< 70% valid or < 10 records). The 0–100 Data Trust Score weights row validity (50%), record volume (25%), and region population coverage (25%).',
  },
]

export function DictionaryPage() {
  return (
    <section aria-labelledby="dictionary-heading" className="space-y-8">
      <header>
        <h1
          id="dictionary-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white"
        >
          Data Dictionary
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Every CSV column, validation rule, and metric calculation used across
          ImpactMap.
        </p>
      </header>

      <div className="rounded-2xl border border-[#e4ddd0] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-[#e4ddd0] px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-[#0f172a] dark:text-white">
            Program records CSV columns
          </h2>
        </div>
        <div className="divide-y divide-[#e4ddd0] dark:divide-slate-800">
          {RECORD_COLUMNS.map((col) => (
            <div key={col.name} className="px-5 py-3.5 text-sm">
              <div className="flex items-center gap-2">
                <code className="font-mono-num rounded-lg bg-[#faf7f2] px-2 py-0.5 text-xs font-semibold text-[#e0533c] dark:bg-slate-800">
                  {col.name}
                </code>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {col.required}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {col.rule}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#e4ddd0] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-[#e4ddd0] px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-[#0f172a] dark:text-white">
            Regions CSV columns
          </h2>
        </div>
        <div className="divide-y divide-[#e4ddd0] dark:divide-slate-800">
          {REGION_COLUMNS.map((col) => (
            <div key={col.name} className="px-5 py-3.5 text-sm">
              <div className="flex items-center gap-2">
                <code className="font-mono-num rounded-lg bg-[#faf7f2] px-2 py-0.5 text-xs font-semibold text-[#e0533c] dark:bg-slate-800">
                  {col.name}
                </code>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {col.required}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {col.rule}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#e4ddd0] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-[#e4ddd0] px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-[#0f172a] dark:text-white">
            Metrics &amp; calculation rules
          </h2>
        </div>
        <div className="divide-y divide-[#e4ddd0] dark:divide-slate-800">
          {METRICS.map((metric) => (
            <div key={metric.name} className="px-5 py-4 text-sm">
              <h3 className="font-semibold text-[#0f172a] dark:text-white">
                {metric.name}
              </h3>
              <p className="font-mono-num mt-1 text-xs text-[#e0533c]">
                {metric.formula}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {metric.notes}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
