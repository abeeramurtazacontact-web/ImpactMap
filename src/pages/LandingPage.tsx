import { ArrowRight, FileText, ListChecks, MapPin, ShieldCheck, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LogoMark } from '../components/LogoMark'

const HOW_IT_WORKS = [
  {
    title: 'Upload your spreadsheets',
    body: 'Two CSVs: what you did (visits, people served, dates) and who lives where (regions and populations). Bad rows are named, not silently dropped.',
  },
  {
    title: 'See what your data can prove',
    body: 'Every number carries a Trust Score. Missing months stay visibly blank. Regions without population data show as grey, never as a guess.',
  },
  {
    title: 'Decide where to go next',
    body: 'Rank regions by need, stress-test the answer, and print a one-page report your board or funder can actually read.',
  },
]

const PRINCIPLES = [
  {
    title: 'Gaps stay gaps',
    body: 'A month with no data is shown as empty, not as zero. Silence in your spreadsheet is never turned into a fact on a chart.',
  },
  {
    title: 'Every number shows its evidence',
    body: 'Each figure says how many rows back it up. A claim built on 12 rows looks different from one built on 400.',
  },
  {
    title: 'Bad rows are named',
    body: 'Rejected rows come back with a specific reason — a bad date, a negative count — so you can fix the source, not just the symptom.',
  },
  {
    title: 'Answers come with doubt attached',
    body: 'Recommendations are stress-tested. If a small change in population flips the answer, we tell you that instead of hiding it.',
  },
]

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f7f9f4]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-[#e5e9e0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <LogoMark size="sm" />
          <nav className="hidden items-center gap-6 text-sm font-semibold text-[#454745] md:flex">
            <a href="#how" className="hover:text-[#163300]">How it works</a>
            <a href="#trust" className="hover:text-[#163300]">Trust principles</a>
            <Link to="/about" className="hover:text-[#163300]">About</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-pill btn-tertiary btn-sm">
              Sign in
            </Link>
            <Link to="/signup" className="btn-pill btn-primary btn-sm">
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
        <div className="animate-enter">
          <p className="label-sm uppercase tracking-widest">Illustrative data throughout</p>
          <h1 className="hero-display mt-3 text-[clamp(48px,9vw,120px)] text-[#163300]">
            Know where your help{' '}
            <span className="hl-lime">reaches</span>. Know how far to trust it.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#454745]">
            You have spreadsheets full of visits and headcounts — but no analyst
            to turn them into answers. So coverage gaps stay invisible, and
            reports to funders show only what looks good.
          </p>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-[#454745]">
            ImpactMap reads the spreadsheets you already have, shows the gaps
            honestly, and tells you how much to trust every number.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/dashboard" className="btn-pill btn-primary">
              Try the demo
            </Link>
            <Link to="/signup" className="btn-pill btn-secondary">
              Sign up
            </Link>
          </div>
          <p className="mt-4 text-sm text-[#868685]">
            For small NGO program managers and the funders who back them.
          </p>
        </div>

        {/* Demo card */}
        <div className="animate-enter" style={{ animationDelay: '120ms' }}>
          <div className="card card-hover p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="label-sm uppercase">Illustrative data</p>
                <p className="hero-display mt-1 text-5xl text-[#163300]">4,318</p>
                <p className="mt-1 text-sm text-[#454745]">
                  people served this half-year
                </p>
              </div>
              <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0 -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e9e0" strokeWidth="10" />
                <circle
                  cx="60" cy="60" r="50" fill="none"
                  stroke="#f5b83d" strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 50}
                  strokeDashoffset={2 * Math.PI * 50 * (1 - 0.72)}
                />
              </svg>
            </div>
            <div className="mt-5 rounded-2xl bg-[#e2f6d5] p-4">
              <p className="text-sm font-semibold text-[#163300]">
                Trust Score 72 of 100 — use with care
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#454745]">
                42 of 57 rows usable. March has no data — we left the gap.
              </p>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center" aria-hidden="true">
              {['#7fd44e', '#9fe870', '#868685'].map((c, i) => (
                <div key={i} className="rounded-xl p-3" style={{ background: i === 2 ? '#eef1ec' : c + '33' }}>
                  <div className="mx-auto h-2.5 w-2.5 rounded-full" style={{ background: c }} />
                  <p className="mt-1.5 text-[10px] font-semibold text-[#454745]">
                    {i === 2 ? 'No data' : 'Covered'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Problem band */}
      <section className="border-y border-[#e5e9e0] bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="hero-display text-4xl text-[#163300] sm:text-5xl">
            The problem isn't your data. It's what you can't <span className="hl-lime">see</span>.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-[#454745]">
            A program manager at a small NGO keeps careful records — but in
            spreadsheets, not systems. Without an analyst, questions like
            &ldquo;which villages are we actually missing?&rdquo; stay unanswered.
            Funders get pretty charts built on shaky numbers, and nobody can
            tell the difference between a gap and a zero.
          </p>
        </div>
      </section>

      {/* How it works — dark band */}
      <section id="how" className="bg-[#163300] py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="hero-display text-4xl sm:text-5xl">How it works</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.title} className="animate-enter" style={{ animationDelay: `${i * 80}ms` }}>
                <span className="font-mono-num inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#9fe870] text-lg font-bold text-[#163300]">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold text-[#9fe870]">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-white/80">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust principles */}
      <section id="trust" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="hero-display text-4xl text-[#163300] sm:text-5xl">
          Four things we refuse to <span className="hl-lime">fake</span>
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {PRINCIPLES.map((p, i) => (
            <div
              key={p.title}
              className="card card-hover animate-enter p-6"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <ShieldCheck className="h-6 w-6 text-[#163300]" strokeWidth={1.75} />
              <h3 className="mt-3 text-lg font-bold text-[#163300]">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#454745]">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-[#9fe870] py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <h2 className="hero-display text-4xl text-[#163300] sm:text-5xl">
            See your own gaps in 3 minutes.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/dashboard" className="btn-pill btn-secondary">
              Try the demo
            </Link>
            <Link to="/signup" className="btn-pill btn-tertiary">
              Sign up
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#163300] py-10 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <LogoMark size="sm" inverted />
          <nav className="flex flex-wrap gap-5 text-sm text-white/70">
            <Link to="/about" className="hover:text-white">About</Link>
            <Link to="/dashboard" className="hover:text-white">Demo</Link>
            <Link to="/login" className="hover:text-white">Sign in</Link>
          </nav>
        </div>
        <p className="mx-auto mt-6 max-w-6xl px-4 text-xs text-white/50 sm:px-6">
          All figures on this site are illustrative. ImpactMap shows the data you
          upload, including the parts you'd rather hide.
        </p>
      </footer>
    </div>
  )
}
