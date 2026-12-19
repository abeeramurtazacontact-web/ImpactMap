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
            className="rounded-lg border border-[#0f5257]/30 bg-[#e6f0f0] p-4 text-sm text-[#1a2426]"
          >
            <p className="font-medium">Reset link sent</p>
            <p className="mt-1 text-[#485659]">
              If an account exists for <span className="font-semibold">{email}</span>,
              you’ll receive a password reset link shortly.
            </p>
          </div>
          <Link
            to="/login"
            className="block w-full rounded-lg bg-[#0f5257] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#0b3f43]"
          >
            Back to sign in
          </Link>
        </div>
      ) : (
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
              htmlFor="forgot-email"
              className="block text-sm font-medium text-[#1a2426]"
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
              className="mt-1.5 block w-full rounded-lg border border-[#dcd7cc] bg-white px-3 py-2 text-sm text-[#1a2426] placeholder-[#6b7280] focus:border-[#0f5257]"
              placeholder="you@organization.org"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#0f5257] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0b3f43] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending reset link…' : 'Send reset link'}
          </button>

          <p className="pt-2 text-center text-sm text-[#485659]">
            Remembered your password?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#0f5257] underline-offset-2 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
