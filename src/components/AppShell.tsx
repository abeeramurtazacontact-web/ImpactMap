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
    <div className="min-h-screen bg-[#f7f9f4] text-[#163300] md:flex dark:bg-[#10230a] dark:text-[#f2f7ec]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-[#e5e9e0] md:bg-white dark:md:border-[#29431c] dark:md:bg-[#16300d]"
      >
        <div>
          <div className="border-b border-[#e5e9e0] px-5 py-5 dark:border-[#29431c]">
            <LogoMark size="sm" />
            <p className="mt-2 truncate text-xs font-medium text-[#868685] dark:text-[#8fa383]">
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
                    `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-[#9fe870] text-[#163300]'
                        : 'text-[#454745] hover:bg-[#e2f6d5] dark:text-[#b8c9ae] dark:hover:bg-[#1d3a13]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#e5e9e0] p-4 dark:border-[#29431c]">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center justify-between rounded-full border border-[#e5e9e0] bg-[#f7f9f4] px-4 py-2 text-xs font-semibold text-[#454745] transition-colors hover:bg-[#e2f6d5] dark:border-[#29431c] dark:bg-[#16300d] dark:text-[#b8c9ae] dark:hover:bg-[#1d3a13]"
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
            className="flex w-full items-center justify-between gap-2 rounded-full border border-[#e5e9e0] bg-white px-4 py-2.5 text-left text-sm transition-colors hover:bg-[#e2f6d5] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#29431c] dark:bg-[#16300d] dark:hover:bg-[#1d3a13]"
          >
            <div className="min-w-0">
              <span className="block truncate text-[11px] text-[#868685] dark:text-[#8fa383]">
                {orgName}
              </span>
              <span className="block font-semibold text-[#163300] dark:text-[#9fe870]">
                {signingOut ? 'Signing out…' : 'Log out'}
              </span>
            </div>
            <LogOut className="h-4 w-4 shrink-0 text-[#868685]" strokeWidth={1.75} />
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="flex items-center justify-between gap-2 border-b border-[#e5e9e0] bg-white px-4 py-3 md:hidden dark:border-[#29431c] dark:bg-[#16300d]">
        <div className="min-w-0 flex-1">
          <LogoMark size="sm" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="rounded-full border border-[#e5e9e0] bg-[#f7f9f4] p-2 text-[#163300] dark:border-[#29431c] dark:bg-[#16300d] dark:text-[#b8c9ae]"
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
            className="max-w-[140px] truncate rounded-full bg-[#163300] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            {signingOut ? 'Signing out…' : `Log out · ${orgName}`}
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
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[#e5e9e0] bg-white/95 backdrop-blur-md md:hidden dark:border-[#29431c] dark:bg-[#16300d]/95"
      >
        {mobileNavItems.slice(0, 5).map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-1 py-2.5 text-center text-[10px] leading-tight font-semibold transition-colors ${
                  isActive
                    ? 'text-[#163300] dark:text-[#9fe870]'
                    : 'text-[#868685] dark:text-[#8fa383]'
                }`
              }
            >
              {(navArgs) => {
                const active = typeof navArgs === 'object' && navArgs !== null && 'isActive' in navArgs ? Boolean((navArgs as { isActive: boolean }).isActive) : false
                return (
                  <>
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={active ? 2.25 : 1.75}
                    />
                    <span className="max-w-full truncate">{item.label}</span>
                  </>
                )
              }}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
