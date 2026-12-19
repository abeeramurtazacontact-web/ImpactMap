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
          className="rounded-xl border border-mint/40 bg-accent-soft p-4 text-sm text-heading"
        >
          <p className="font-medium">
            Confirmation email sent to <span className="font-semibold">{email}</span>.
          </p>
          <p className="mt-1.5 text-body">
            Open the link in that email to confirm your address, then sign in to
            access your dashboard.
          </p>
        </div>

        <Link
          to="/login"
          className="btn btn-primary mt-6 w-full"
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
            className="rounded-xl border border-coral/40 bg-coral/10 px-3.5 py-2.5 text-sm text-coral"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="signup-org"
            className="block text-sm font-medium text-body"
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
            className="field mt-1.5"
            placeholder="e.g., Community Health Partners"
          />
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-sm font-medium text-body"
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
            className="field mt-1.5"
            placeholder="you@organization.org"
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-body"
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
            className="field mt-1.5"
            placeholder="At least 8 characters"
          />
          <p id="signup-password-hint" className="mt-1 text-xs text-muted">
            Minimum {MIN_PASSWORD_LENGTH} characters.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-mint underline-offset-2 hover:text-mint-strong"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
