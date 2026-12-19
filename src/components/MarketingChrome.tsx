import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogoMark } from './LogoMark'

export interface MarketingNavItem {
  label: string
  /** Router path (renders a <Link>). */
  to?: string
  /** In-page anchor, e.g. "#how" (renders a native <a>). */
  hash?: string
}

const NAV_LINK =
  'block rounded-lg px-3 py-2 text-sm font-semibold text-body transition-colors hover:bg-elevated hover:text-heading'

export function MarketingHeader({ nav }: { nav: MarketingNavItem[] }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          aria-label="ImpactMap home"
          className="shrink-0"
          onClick={close}
        >
          <LogoMark size="sm" />
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-body md:flex">
          {nav.map((item) =>
            item.hash ? (
              <a
                key={item.label}
                href={item.hash}
                className="transition-colors hover:text-accent"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to ?? '/'}
                className="transition-colors hover:text-accent"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="btn btn-ghost btn-sm hidden sm:inline-flex"
          >
            Sign in
          </Link>
          <Link to="/signup" className="btn btn-primary btn-sm">
            Sign up
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-sm !px-2.5 md:hidden"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            aria-controls="marketing-mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <X className="h-5 w-5" strokeWidth={2} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="marketing-mobile-nav"
          className="border-t border-line bg-canvas px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.label}>
                {item.hash ? (
                  <a href={item.hash} className={NAV_LINK} onClick={close}>
                    {item.label}
                  </a>
                ) : (
                  <Link
                    to={item.to ?? '/'}
                    className={NAV_LINK}
                    onClick={close}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
            <li className="mt-1 sm:hidden">
              <Link to="/login" className={NAV_LINK} onClick={close}>
                Sign in
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}

export function MarketingFooter() {
  return (
    <footer className="bg-instrument py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <LogoMark size="sm" inverted />
        <nav className="flex flex-wrap gap-5 text-sm text-[#9BAEB8]">
          <Link to="/about" className="transition-colors hover:text-[#64F5C2]">
            About
          </Link>
          <Link to="/demo" className="transition-colors hover:text-[#64F5C2]">
            Live demo
          </Link>
          <Link to="/login" className="transition-colors hover:text-[#64F5C2]">
            Sign in
          </Link>
        </nav>
      </div>
      <p className="mx-auto mt-6 max-w-6xl px-4 text-xs text-[#6F8794] sm:px-6">
        All figures on this marketing site are illustrative. ImpactMap shows the
        data you upload, including the parts you&rsquo;d rather hide.
      </p>
    </footer>
  )
}
