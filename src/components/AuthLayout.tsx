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
    <div className="min-h-screen bg-[#faf7f2] text-[#0f172a] lg:grid lg:grid-cols-12 dark:bg-[#0b1120] dark:text-slate-100">
      {/* Left Brand Story Panel */}
      <aside className="relative flex flex-col justify-between bg-[#0f172a] px-8 py-10 text-[#faf7f2] lg:col-span-5 lg:px-12 lg:py-14">
        <div>
          <LogoMark showTagline inverted />

          <h2 className="font-display mt-12 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Honest data, made visible.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            Turn messy NGO spreadsheets into clear impact numbers, gap-honest
            trends, and a map of underserved communities—without hiding what
            your data cannot prove.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-slate-200">
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <span>
                <strong>Data Trust Score:</strong> Every metric wears its row
                completeness and confidence level on its sleeve.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#e0533c]" />
              <span>
                <strong>Gaps stay visible:</strong> Missing months render as
                hatched bands, never fabricated zeros.
              </span>
            </li>
          </ul>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-700/80 bg-slate-800/60 p-4 text-xs text-slate-300">
          <p className="font-semibold text-white">
            Built for small teams with real spreadsheets
          </p>
          <p className="mt-1 leading-relaxed text-slate-400">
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
          className="absolute right-6 top-6 rounded-xl border border-[#e4ddd0] bg-white p-2.5 text-slate-700 shadow-xs transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl dark:text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          </div>

          <main className="rounded-2xl border border-[#e4ddd0] bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
