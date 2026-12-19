import {
  BarChart3,
  Database,
  Eye,
  FileCheck2,
  Map as MapIcon,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LogoMark } from '../components/LogoMark'

const PRINCIPLES: { icon: ReactNode; title: string; body: string }[] = [
  {
    icon: <Eye className="h-5 w-5 text-accent" strokeWidth={1.75} />,
    title: 'Gaps stay gaps',
    body: 'A month with no data is rendered as an empty, hatched band — never as a zero. Silence in a spreadsheet is not turned into a fact on a chart.',
  },
  {
    icon: <FileCheck2 className="h-5 w-5 text-accent" strokeWidth={1.75} />,
    title: 'Every number shows its evidence',
    body: 'Each figure carries the number of rows behind it and a completeness score, so a claim built on 12 rows never looks the same as one built on 400.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5 text-accent" strokeWidth={1.75} />,
    title: 'Bad rows are named',
    body: 'Rejected rows come back with a specific reason — a malformed date, a negative count — so the source can be fixed, not just the symptom hidden.',
  },
  {
    icon: <Sparkles className="h-5 w-5 text-accent" strokeWidth={1.75} />,
    title: 'Answers come with doubt attached',
    body: 'Recommendations are stress-tested. If a small change in population flips the ranking, ImpactMap says so instead of quietly picking a winner.',
  },
]

const STEPS: { icon: ReactNode; title: string; body: string }[] = [
  {
    icon: <Upload className="h-5 w-5 text-accent" strokeWidth={1.75} />,
    title: 'Upload what you already keep',
    body: 'Two CSVs: what you did (visits, people served, dates) and who lives where (regions and populations). Rows that fail validation are listed by name.',
  },
  {
    icon: <Database className="h-5 w-5 text-accent" strokeWidth={1.75} />,
    title: 'Read what your data can prove',
    body: 'Dashboard and trends are built only from usable rows. Missing periods stay visibly blank; regions without population stay grey rather than guessed.',
  },
  {
    icon: <MapIcon className="h-5 w-5 text-accent" strokeWidth={1.75} />,
    title: 'Decide where to go next',
    body: 'Rank regions by unmet need, test how sensitive the answer is, and print a one-page report a board or funder can actually read.',
  },
  {
    icon: <BarChart3 className="h-5 w-5 text-accent" strokeWidth={1.75} />,
    title: 'Report without overclaiming',
    body: 'The funder report states its own confidence and flags low-coverage areas, so a strong story never rests on a number the data cannot support.',
  },
]

export function AboutPage() {
  return (
    <div className="min-h-screen bg-canvas text-body">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="ImpactMap home">
            <LogoMark size="sm" />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-body md:flex">
            <Link to="/" className="transition-colors hover:text-accent">
              Home
            </Link>
            <a href="#trust" className="transition-colors hover:text-accent">
              Trust principles
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="tech-grid pointer-events-none absolute inset-0 opacity-30"
        />
        <div className="relative mx-auto max-w-4xl px-4 pb-4 pt-16 text-center sm:px-6 lg:pt-20">
          <p className="label-sm">About ImpactMap</p>
          <h1 className="hero-display mx-auto mt-3 max-w-3xl text-[clamp(36px,6vw,72px)] text-heading">
            Impact reporting that refuses to <span className="hl-mint">guess</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-body">
            Small NGOs collect honest data in messy spreadsheets — then lose the
            truth somewhere between the raw rows and the report. ImpactMap turns
            those spreadsheets into clear, defensible answers about who is being
            reached, who is being missed, and how far each number can be trusted.
          </p>
        </div>
      </section>

      {/* Why we built it */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h2 className="hero-display text-3xl text-heading sm:text-4xl">
          Why we built it
        </h2>
        <div className="mt-6 space-y-4 text-lg leading-relaxed text-body">
          <p>
            A program manager keeps careful records — visits, headcounts, dates —
            but in spreadsheets, not systems. Without an analyst, questions like
            &ldquo;which villages are we actually missing?&rdquo; stay
            unanswered, and funders receive polished charts built on numbers
            nobody can verify.
          </p>
          <p>
            The result is a quiet, expensive mistake: gaps are mistaken for
            zeros, duplicated visits inflate totals, and the communities most in
            need are the least visible precisely because they were never
            recorded. ImpactMap exists to make those gaps impossible to ignore —
            and to make every published figure carry its own evidence.
          </p>
        </div>
      </section>

      {/* How it works in practice */}
      <section className="border-y border-line bg-card py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="hero-display text-3xl text-heading sm:text-4xl">
            Four steps, one honest pipeline
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                className="card card-hover animate-enter p-6"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft ring-1 ring-inset ring-mint/30">
                  {step.icon}
                </span>
                <h3 className="mt-3 text-lg font-bold text-heading">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-body">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we refuse to fake */}
      <section id="trust" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="hero-display text-3xl text-heading sm:text-4xl">
          Four things we refuse to <span className="hl-mint">fake</span>
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {PRINCIPLES.map((p, i) => (
            <div
              key={p.title}
              className="card card-hover animate-enter p-6"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft ring-1 ring-inset ring-mint/30">
                {p.icon}
              </span>
              <h3 className="mt-3 text-lg font-bold text-heading">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-body">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How your data is handled */}
      <section className="border-y border-line bg-card py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="hero-display text-3xl text-heading sm:text-4xl">
            How your data is handled
          </h2>
          <ul className="mt-6 space-y-4">
            {[
              'Accounts are secured with email and password authentication, and each organization’s records are kept isolated from every other organization.',
              'Every upload can be reviewed and deleted from the Uploads history, so bad data does not linger in your numbers.',
              'The demo dataset is clearly labelled as illustrative at every point it appears — it is never mixed into your own figures.',
              'No metric is ever invented: if a value cannot be computed from the rows you provided, it is shown as no data rather than a plausible-looking number.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                  strokeWidth={1.75}
                />
                <span className="leading-relaxed text-body">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Who it's for */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h2 className="hero-display text-3xl text-heading sm:text-4xl">
          Who it&rsquo;s for
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="card p-6">
            <h3 className="text-lg font-bold text-heading">
              Small NGO program managers
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-body">
              Teams who keep the data but have no analyst to interpret it, and
              who need to know where to send limited resources next.
            </p>
          </div>
          <div className="card p-6">
            <h3 className="text-lg font-bold text-heading">
              The funders who back them
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-body">
              Boards and grant-makers who want to see coverage honestly —
              including the parts that are incomplete — before committing the
              next tranche.
            </p>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-mint py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <h2 className="hero-display text-3xl text-mint-ink sm:text-4xl">
            See your own gaps in 3 minutes.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/dashboard" className="btn btn-primary">
              Try the demo
            </Link>
            <Link
              to="/signup"
              className="btn border border-mint-ink/30 text-mint-ink hover:bg-mint-ink/10"
            >
              Sign up
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-instrument py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <LogoMark size="sm" inverted />
          <nav className="flex flex-wrap gap-5 text-sm text-[#9BAEB8]">
            <Link to="/" className="transition-colors hover:text-[#64F5C2]">
              Home
            </Link>
            <Link
              to="/dashboard"
              className="transition-colors hover:text-[#64F5C2]"
            >
              Demo
            </Link>
            <Link to="/login" className="transition-colors hover:text-[#64F5C2]">
              Sign in
            </Link>
          </nav>
        </div>
        <p className="mx-auto mt-6 max-w-6xl px-4 text-xs text-[#6F8794] sm:px-6">
          All figures on the marketing site are illustrative. ImpactMap shows the
          data you upload, including the parts you&rsquo;d rather hide.
        </p>
      </footer>
    </div>
  )
}
