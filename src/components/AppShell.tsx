import {
  BookOpen,
  ClipboardList,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  Sun,
  Upload,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { LogoMark } from './LogoMark'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'Upload', icon: Upload },
  { to: '/uploads', label: 'Uploads', icon: History },
  { to: '/map', label: 'Map', icon: MapPin },
  { to: '/decide', label: 'Decide', icon: ClipboardList },
  { to: '/report', label: 'Report', icon: FileText },
  { to: '/dictionary', label: 'Dictionary', icon: BookOpen },
] as const

export function AppShell() {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  const orgName =
    typeof user?.user_metadata?.org_name === 'string' &&
    user.user_metadata.org_name.trim().length > 0
      ? user.user_metadata.org_name.trim()
      : user?.email ?? 'Organization'

  async function handleLogout() {
    setSigningOut(true)
    await signOut()
    setSigningOut(false)
    navigate('/login', { replace: true })
  }

  const mobileNavItems = NAV_ITEMS.filter((item) =>
    ['dashboard', 'upload', 'map', 'decide', 'report'].some((k) =>
      item.to.startsWith(`/${k}`)
    )
  )

  return (
    <div className="min-h-screen bg-canvas text-body md:flex">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-line md:bg-card"
      >
        <div>
          <div className="border-b border-line px-5 py-5">
            <LogoMark size="sm" />
            <p className="mt-2 truncate text-xs font-medium text-muted">
              {orgName}
            </p>
          </div>

          <nav className="space-y-1 p-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-accent-soft text-accent ring-1 ring-inset ring-mint/40'
                        : 'text-body hover:bg-elevated hover:text-heading'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className="h-4 w-4 shrink-0"
                        strokeWidth={isActive ? 2.25 : 1.75}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-line p-4">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center justify-between rounded-xl border border-line bg-subtle px-4 py-2 text-xs font-semibold text-body transition-colors hover:border-line-strong hover:text-heading"
          >
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-subtle px-4 py-2.5 text-left text-sm transition-colors hover:border-line-strong hover:bg-elevated disabled:cursor-not-allowed disabled:opacity-60"
          >
            <div className="min-w-0">
              <span className="block truncate text-[11px] text-muted">
                {orgName}
              </span>
              <span className="block font-semibold text-heading">
                {signingOut ? 'Signing out…' : 'Log out'}
              </span>
            </div>
            <LogOut
              className="h-4 w-4 shrink-0 text-muted"
              strokeWidth={1.75}
            />
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="flex items-center justify-between gap-2 border-b border-line bg-card px-4 py-3 md:hidden">
        <div className="min-w-0 flex-1">
          <LogoMark size="sm" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="rounded-xl border border-line bg-subtle p-2 text-body transition-colors hover:text-accent"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="btn btn-primary btn-sm max-w-[150px]"
          >
            <span className="truncate">
              {signingOut ? 'Signing out…' : `Log out · ${orgName}`}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 pb-24 sm:px-8 md:py-8 md:pb-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-card/95 backdrop-blur-md md:hidden"
      >
        {mobileNavItems.slice(0, 5).map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-1 py-2.5 text-center text-[10px] leading-tight font-semibold transition-colors ${
                  isActive ? 'text-accent' : 'text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} />
                  <span className="max-w-full truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
