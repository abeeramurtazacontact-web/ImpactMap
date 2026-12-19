import {
  BookOpen,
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
  { to: '/dictionary', label: 'Data dictionary', icon: BookOpen },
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

  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#0f172a] md:flex dark:bg-[#0b1120] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:w-68 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-[#e4ddd0] md:bg-white dark:md:border-slate-800 dark:md:bg-slate-900"
      >
        <div>
          <div className="border-b border-[#e4ddd0] px-5 py-5 dark:border-slate-800">
            <LogoMark size="sm" />
            <p className="mt-2 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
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
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-[#0f172a] text-white shadow-xs dark:bg-[#e0533c]'
                        : 'text-slate-700 hover:bg-[#f1ebe1] dark:text-slate-300 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#e4ddd0] p-4 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center justify-between rounded-xl border border-[#e4ddd0] bg-[#faf7f2] px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#f1ebe1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#e4ddd0] bg-white px-3 py-2.5 text-left text-sm transition-colors hover:bg-[#f1ebe1] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <div className="min-w-0">
              <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                {orgName}
              </span>
              <span className="block font-semibold text-[#e0533c]">
                {signingOut ? 'Signing out…' : 'Log out'}
              </span>
            </div>
            <LogOut className="h-4 w-4 shrink-0 text-slate-400" />
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="flex items-center justify-between gap-2 border-b border-[#e4ddd0] bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="min-w-0 flex-1">
          <LogoMark size="sm" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="rounded-xl border border-[#e4ddd0] bg-[#faf7f2] p-2 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="max-w-[150px] truncate rounded-xl border border-[#e4ddd0] bg-[#faf7f2] px-3 py-1.5 text-xs font-semibold text-[#e0533c] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800"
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
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[#e4ddd0] bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-1 py-2 text-center text-[10px] leading-tight font-semibold transition-colors ${
                  isActive
                    ? 'border-t-2 border-[#e0533c] bg-[#e0533c]/10 text-[#e0533c]'
                    : 'text-slate-600 dark:text-slate-400'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-full">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
