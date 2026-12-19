import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../contexts/AuthContext'
import { MIN_PASSWORD_LENGTH, validatePassword } from '../lib/authErrors'

export function SignupPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [orgName, setOrgName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmationSent, setConfirmationSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!orgName.trim()) {
      setError('Please enter your organization name.')
      return
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      setError(passwordError)
      return
    }

    setSubmitting(true)
    const result = await signUp(email, password, orgName)
    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    if (result.needsEmailConfirmation) {
      setConfirmationSent(true)
      return
    }

    navigate('/dashboard', { replace: true })
  }

  if (confirmationSent) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="We sent a confirmation link to activate your account."
      >
        <div
          role="status"
          className="rounded-lg border border-[#0f5257]/30 bg-[#e6f0f0] p-4 text-sm text-[#1a2426]"
        >
          <p className="font-medium">
            Confirmation email sent to <span className="font-semibold">{email}</span>.
          </p>
          <p className="mt-1.5 text-[#485659]">
            Open the link in that email to confirm your address, then sign in to
            access your dashboard.
          </p>
        </div>

        <Link
          to="/login"
          className="mt-6 block w-full rounded-lg bg-[#0f5257] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#0b3f43]"
        >
          Go to sign in
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create your organization account"
      subtitle="Start turning CSV program records into transparent impact metrics."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="signup-org"
            className="block text-sm font-medium text-[#1a2426]"
          >
            Organization name
          </label>
          <input
            id="signup-org"
            name="orgName"
            type="text"
            autoComplete="organization"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-[#dcd7cc] bg-white px-3 py-2 text-sm text-[#1a2426] placeholder-[#6b7280] focus:border-[#0f5257]"
            placeholder="e.g., Community Health Partners"
          />
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-sm font-medium text-[#1a2426]"
          >
            Email address
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-[#dcd7cc] bg-white px-3 py-2 text-sm text-[#1a2426] placeholder-[#6b7280] focus:border-[#0f5257]"
            placeholder="you@organization.org"
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-[#1a2426]"
          >
            Password
          </label>
          <input
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            aria-describedby="signup-password-hint"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-[#dcd7cc] bg-white px-3 py-2 text-sm text-[#1a2426] placeholder-[#6b7280] focus:border-[#0f5257]"
            placeholder="At least 8 characters"
          />
          <p id="signup-password-hint" className="mt-1 text-xs text-[#485659]">
            Minimum {MIN_PASSWORD_LENGTH} characters.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#0f172a] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#e0533c] dark:hover:bg-[#c6412b]"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#e0533c] underline-offset-2 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
