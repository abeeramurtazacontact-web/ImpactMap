import { Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../contexts/AuthContext'
import { loadSampleDemoDataset } from '../lib/demoLoader'
import { supabase } from '../lib/supabase'

interface RedirectState {
  from?: {
    pathname?: string
    search?: string
    hash?: string
  }
}

export function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [demoNotice, setDemoNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)

  const state = location.state as RedirectState | null
  const fromPath = state?.from?.pathname
    ? `${state.from.pathname}${state.from.search ?? ''}${state.from.hash ?? ''}`
    : '/dashboard'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    const result = await signIn(email, password)
    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    navigate(fromPath, { replace: true })
  }

  async function handleTryDemo() {
    setError(null)
    setDemoNotice(null)

    if (!email.trim() || !password) {
      window.sessionStorage.setItem('impactmap_pending_demo', '1')
      setDemoNotice(
        'Demo mode armed: sign in with your account (or create one) and we will load the sample dataset into your workspace automatically.'
      )
      return
    }

    setDemoLoading(true)
    const result = await signIn(email, password)
    if (result.error) {
      setDemoLoading(false)
      setError(result.error)
      return
    }

    const { data } = await supabase.auth.getUser()
    if (data.user) {
      try {
        await loadSampleDemoDataset(data.user.id)
      } catch (err) {
        setDemoLoading(false)
        setError(
          err instanceof Error ? err.message : 'Failed to load demo data.'
        )
        return
      }
    }

    setDemoLoading(false)
    navigate('/dashboard', { replace: true })
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to view your organization’s impact numbers, trends, and coverage map."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
          >
            {error}
          </div>
        )}

        {demoNotice && (
          <div
            role="status"
            className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
          >
            {demoNotice}
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-[#0f172a] dark:text-slate-200"
          >
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 block w-full rounded-xl border border-[#e4ddd0] bg-white px-3.5 py-2.5 text-sm text-[#0f172a] placeholder-slate-400 focus:border-[#e0533c] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            placeholder="you@organization.org"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#0f172a] dark:text-slate-200"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#e0533c] underline-offset-2 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 block w-full rounded-xl border border-[#e4ddd0] bg-white px-3.5 py-2.5 text-sm text-[#0f172a] placeholder-slate-400 focus:border-[#e0533c] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            placeholder="Enter your password"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || demoLoading}
          className="w-full rounded-xl bg-[#0f172a] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#e0533c] dark:hover:bg-[#c6412b]"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        <button
          type="button"
          onClick={handleTryDemo}
          disabled={submitting || demoLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e0533c]/40 bg-[#e0533c]/10 px-4 py-2.5 text-sm font-semibold text-[#b83723] transition-colors hover:bg-[#e0533c]/15 disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#ff8a75]"
        >
          <Sparkles className="h-4 w-4" />
          {demoLoading ? 'Loading sample story…' : 'Try the demo'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        New to ImpactMap?{' '}
        <Link
          to="/signup"
          className="font-semibold text-[#e0533c] underline-offset-2 hover:underline"
        >
          Create an organization account
        </Link>
      </p>
    </AuthLayout>
  )
}
