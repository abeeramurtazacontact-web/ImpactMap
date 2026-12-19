import { CheckCircle2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../contexts/AuthContext'

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth()

  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    const result = await resetPassword(email)
    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setSent(true)
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we’ll send you a link to choose a new password."
    >
      {sent ? (
        <div className="space-y-4">
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-mint/40 bg-accent-soft p-4"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint" strokeWidth={1.75} />
            <div className="text-sm">
              <p className="font-medium text-heading">Reset link sent</p>
              <p className="mt-1 text-body">
                If an account exists for{' '}
                <span className="font-semibold text-heading">{email}</span>, you’ll
                receive a password reset link shortly.
              </p>
            </div>
          </div>
          <Link to="/login" className="btn btn-secondary w-full">
            Back to sign in
          </Link>
        </div>
      ) : (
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
              htmlFor="forgot-email"
              className="block text-sm font-medium text-body"
            >
              Email address
            </label>
            <input
              id="forgot-email"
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

          <button type="submit" disabled={submitting} className="btn btn-primary w-full">
            {submitting ? 'Sending reset link…' : 'Send reset link'}
          </button>

          <p className="pt-2 text-center text-sm text-muted">
            Remembered your password?{' '}
            <Link
              to="/login"
              className="font-semibold text-mint underline-offset-2 hover:text-mint-strong"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
