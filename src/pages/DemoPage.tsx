import {
  AlertTriangle,
  ArrowRight,
  Eye,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { MarketingFooter, MarketingHeader } from '../components/MarketingChrome'
import { TrustScoreRing } from '../components/TrustScoreRing'
import { buildCoverageScale, getCoverageColor } from '../lib/analytics'
import { computeDemoViewModel } from '../lib/demoDataset'

export function DemoPage() {
  const demo = useMemo(() => computeDemoViewModel(), [])

  const chartData = useMemo(() => {
    const maxVal = demo.monthlySeries.reduce(
      (max, pt) =>
        pt.total_beneficiaries !== null && pt.total_beneficiaries > max
          ? pt.total_beneficiaries
          : max,
      0
    )
    const bandHeight = maxVal > 0 ? maxVal : 100
    return demo.monthlySeries.map((pt) => ({
      ...pt,
      gapBand: pt.isGap ? bandHeight : null,
    }))
  }, [demo.monthlySeries])

  const coverageScale = useMemo(
    () => buildCoverageScale(demo.rankedCoverage),
    [demo.rankedCoverage]
  )
  const maxServedPer1000 = useMemo(
    () =>
      demo.rankedCoverage.reduce(
        (max, r) => Math.max(max, Number(r.served_per_1000)),
        0
      ),
    [demo.rankedCoverage]
  )

  const kpis = [
    {
      label: 'People served',
      value: demo.totalBeneficiaries.toLocaleString(),
      sub: `across ${demo.totalRecords} valid records`,
    },
    {
      label: 'Regions ranked',
      value: `${demo.regionsWithCoverage}/${demo.totalRegions}`,
      sub: `${demo.noDataRegions.length} left grey — no population data`,
    },
    {
      label: 'Rows usable',
      value: `${demo.completenessPct}%`,
      sub: `${demo.validRows} of ${demo.totalUploadedRows} rows passed validation`,
    },
    {
      label: 'Coverage gaps',
      value: `${demo.gapMonths.length}`,
      sub:
        demo.gapMonths.length === 0
          ? 'no missing months in range'
          : `missing month${demo.gapMonths.length === 1 ? '' : 's'}: ${demo.gapMonths
              .map((m) => m.label)
              .join(', ')}`,
    },
  ]

  return (
    <div className="min-h-screen bg-canvas text-body">
      <MarketingHeader
        nav={[
          { label: 'Home', to: '/' },
          { label: 'About', to: '/about' },
        ]}
      />

      {/* Demo mode strip */}
      <div className="border-b border-line bg-accent-soft">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2.5 text-xs font-semibold text-accent sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/15 px-2.5 py-1 ring-1 ring-inset ring-mint/40">
            <Eye className="h-3.5 w-3.5" strokeWidth={2} />
            Live demo
          </span>
          <span className="text-body">
            Running on an illustrative dataset — every figure below is computed
            by ImpactMap, not hand-written.
          </span>
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="tech-grid pointer-events-none absolute inset-0 opacity-30"
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 lg:pt-16">
          <p className="label-sm">Illustrative dataset</p>
          <h1 className="hero-display mt-3 max-w-3xl text-[clamp(34px,6vw,64px)] text-heading">
            See ImpactMap on a real, <span className="hl-mint">messy</span>{' '}
            dataset.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-body">
            This is the product running end-to-end on two illustrative CSVs —
            including dropped rows, a missing month, and a badly underserved
            region. Nothing here is hidden or smoothed over.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/signup" className="btn btn-primary">
              Run this on your own data
            </Link>
            <Link to="/" className="btn btn-secondary">
              How it works
            </Link>
          </div>
        </div>
      </section>

      {/* Trust score + hero insight */}
      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <div className="card card-accent p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-mint">
                Honest impact overview
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-heading sm:text-4xl">
                {demo.heroInsight ??
                  'Upload a Regions CSV with population counts to unlock per-1,000 coverage insights.'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-body">
                ImpactMap refuses to turn missing data into a confident answer.
                The score below is derived from row validity, record volume and
                region coverage — and it is deliberately not a perfect 100.
              </p>
            </div>
            <TrustScoreRing trustScore={demo.trustScore} />
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi, i) => (
            <article
              key={kpi.label}
              style={{ animationDelay: `${i * 60}ms` }}
              className="animate-enter card card-hover p-5"
            >
              <h3 className="label-sm">{kpi.label}</h3>
              <p className="font-mono-num mt-2 text-3xl font-bold text-heading">
                {kpi.value}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {kpi.sub}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Gap-honest trend */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="card p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-heading">
                Monthly beneficiaries trend
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Hatched grey bands mark &ldquo;No data uploaded&rdquo; months —
                never zero-filled.
              </p>
            </div>
            {demo.gapMonths.length > 0 && (
              <span className="chip chip-amber">
                <AlertTriangle className="h-3 w-3" />
                {demo.gapMonths.length} gap
                {demo.gapMonths.length === 1 ? '' : 's'} left blank
              </span>
            )}
          </div>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 14, right: 20, left: 0, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="demo-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#64F5C2" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#64F5C2" stopOpacity={0.02} />
                  </linearGradient>
                  <pattern
                    id="demo-gap-hatch"
                    width="8"
                    height="8"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="8" height="8" fill="#526B80" fillOpacity="0.14" />
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="8"
                      stroke="#526B80"
                      strokeWidth="2"
                      strokeOpacity="0.55"
                    />
                  </pattern>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#526B80"
                  strokeOpacity={0.25}
                />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6F8794' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6F8794' }} />
                <Tooltip
                  contentStyle={{
                    background: '#1b2934',
                    border: '1px solid #263946',
                    borderRadius: 12,
                    fontSize: 12,
                    color: '#e8f0f2',
                  }}
                  labelStyle={{ color: '#9baeb8' }}
                />
                <Bar
                  dataKey="gapBand"
                  fill="url(#demo-gap-hatch)"
                  barSize={46}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="total_beneficiaries"
                  stroke="#64F5C2"
                  strokeWidth={2.5}
                  fill="url(#demo-area)"
                  dot={{ r: 4, fill: '#64F5C2', strokeWidth: 2, stroke: '#0D141B' }}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Coverage ranking + rejected rows */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-heading">
            Most underserved regions
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Services delivered per 1,000 residents, lowest first.
          </p>
          <ul className="mt-5 space-y-4">
            {demo.rankedCoverage.slice(0, 6).map((r) => {
              const value = Number(r.served_per_1000)
              const width =
                maxServedPer1000 > 0
                  ? Math.max(4, Math.round((value / maxServedPer1000) * 100))
                  : 4
              return (
                <li key={r.region}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-semibold text-heading">
                      {r.region}
                    </span>
                    <span className="font-mono-num shrink-0 font-semibold text-body">
                      {value} / 1k
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-subtle">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${width}%`,
                        background: getCoverageColor(r, coverageScale),
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-muted">
                    {Number(r.beneficiaries_served).toLocaleString()} served ·{' '}
                    {r.population
                      ? Number(r.population).toLocaleString()
                      : 'no'}{' '}
                    population · {r.record_count} records
                  </p>
                </li>
              )
            })}
          </ul>

          {demo.noDataRegions.length > 0 && (
            <div className="mt-6 rounded-xl border border-line bg-subtle p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-body">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                Left grey — no population data
              </p>
              <p className="mt-1 text-xs text-muted">
                {demo.noDataRegions.map((r) => r.region).join(', ')}. We show
                these as unknown rather than assuming a coverage level.
              </p>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-heading">
            {demo.rejectedRows} rows rejected — and why
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Bad rows are named with a specific reason, so the source can be
            fixed instead of the symptom hidden.
          </p>
          <ul className="mt-5 space-y-2.5">
            {demo.rejected.slice(0, 8).map((row) => (
              <li
                key={row.rowNumber}
                className="rounded-xl border border-coral/30 bg-coral/5 px-3.5 py-2.5 text-xs text-body"
              >
                {row.reason}
              </li>
            ))}
          </ul>
          {demo.rejected.length > 8 && (
            <p className="mt-3 text-xs text-muted">
              + {demo.rejected.length - 8} more rejected rows in the full
              dataset.
            </p>
          )}
        </div>
      </section>

      {/* Distinctive core feature callout */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft ring-1 ring-inset ring-mint/30">
              <ShieldCheck className="h-5 w-5 text-accent" strokeWidth={1.75} />
            </span>
            <h3 className="mt-3 text-base font-bold text-heading">
              Trust Score, explained
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              Every headline number is backed by a score you can open and read —
              not a black box.
            </p>
          </div>
          <div className="card p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft ring-1 ring-inset ring-mint/30">
              <Eye className="h-5 w-5 text-accent" strokeWidth={1.75} />
            </span>
            <h3 className="mt-3 text-base font-bold text-heading">
              Gaps stay gaps
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              Missing months render as hatched bands and unrankable regions stay
              grey — never a fabricated zero.
            </p>
          </div>
          <div className="card p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft ring-1 ring-inset ring-mint/30">
              <Sparkles className="h-5 w-5 text-accent" strokeWidth={1.75} />
            </span>
            <h3 className="mt-3 text-base font-bold text-heading">
              Decisions you can defend
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              Rank regions by unmet need and stress-test the answer before
              committing limited resources.
            </p>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="mt-6 bg-mint py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <h2 className="hero-display text-3xl text-mint-ink sm:text-4xl">
            Run this on your own CSVs.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/signup"
              className="btn bg-mint-ink text-[#E8F0F2] hover:bg-[#0d2b22]"
            >
              Create free account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="btn border border-mint-ink/30 text-mint-ink hover:bg-mint-ink/10"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  )
}
