import { Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { LogoMark } from './LogoMark'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-canvas text-body lg:grid lg:grid-cols-12">
      {/* Left Brand Story Panel */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-[#0D141B] px-8 py-10 text-[#E8F0F2] lg:col-span-5 lg:px-12 lg:py-14">
        {/* Subtle technical grid + mint glow */}
        <div
          aria-hidden="true"
          className="tech-grid pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, #64F5C2, transparent 70%)' }}
        />

        <div className="relative">
          <LogoMark showTagline inverted />

          <h2 className="font-display mt-12 text-3xl font-bold leading-tight tracking-tight text-[#E8F0F2] sm:text-4xl">
            Honest data, made <span className="hl-mint">visible</span>.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#9BAEB8]">
            Turn messy NGO spreadsheets into clear impact numbers, gap-honest
            trends, and a map of underserved communities—without hiding what
            your data cannot prove.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-[#C3D0D8]">
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint" strokeWidth={1.75} />
              <span>
                <strong className="text-[#E8F0F2]">Data Trust Score:</strong>{' '}
                Every metric wears its row completeness and confidence level on
                its sleeve.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-mint" strokeWidth={1.75} />
              <span>
                <strong className="text-[#E8F0F2]">Gaps stay visible:</strong>{' '}
                Missing months render as hatched bands, never fabricated zeros.
              </span>
            </li>
          </ul>
        </div>

        <div className="relative mt-10 rounded-2xl border border-[#263946] bg-[#16222C] p-4 text-xs text-[#9BAEB8]">
          <p className="font-semibold text-[#E8F0F2]">
            Built for small teams with real spreadsheets
          </p>
          <p className="mt-1 leading-relaxed text-[#9BAEB8]">
            Bad rows are named and fixed before import. Every organization’s
            data stays strictly isolated.
          </p>
        </div>
      </aside>

      {/* Right Form Panel */}
      <div className="relative flex flex-col justify-center px-6 py-12 sm:px-10 lg:col-span-7">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="absolute right-6 top-6 rounded-xl border border-line bg-card p-2.5 text-body transition-colors hover:border-line-strong hover:text-accent"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-body">{subtitle}</p>
          </div>

          <main className="card p-6 sm:p-8">{children}</main>
        </div>
      </div>
    </div>
  )
}
