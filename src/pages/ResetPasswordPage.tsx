import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { useAuth } from '../contexts/AuthContext'
import { MIN_PASSWORD_LENGTH, validatePassword } from '../lib/authErrors'

export function ResetPasswordPage() {
  const { user, loading, updatePassword } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [updated, setUpdated] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const passwordError = validatePassword(password)
    if (passwordError) {
      setError(passwordError)
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter them.')
      return
    }

    setSubmitting(true)
    const result = await updatePassword(password)
    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setUpdated(true)
  }

  if (loading) {
    return (
      <AuthLayout
        title="Verifying reset link"
        subtitle="Please wait while we verify your recovery session."
      >
        <div role="status" className="flex items-center justify-center py-6">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#dcd7cc] border-t-[#0f5257]" />
        </div>
      </AuthLayout>
    )
  }

  if (!user && !updated) {
    return (
      <AuthLayout
        title="Reset link expired or invalid"
        subtitle="Request a new password reset link to continue."
      >
        <div
          role="alert"
          className="rounded-lg border border-amber-300 bg-[#fef3c7] p-4 text-sm text-amber-950"
        >
          No active recovery session was found. Password reset links expire
          after a short time or can only be used once.
        </div>
        <Link
          to="/forgot-password"
          className="mt-6 block w-full rounded-lg bg-[#0f5257] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#0b3f43]"
        >
          Request a new reset link
        </Link>
      </AuthLayout>
    )
  }

  if (updated) {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="Your new password is active."
      >
        <div
          role="status"
          className="rounded-lg border border-[#0f5257]/30 bg-[#e6f0f0] p-4 text-sm text-[#1a2426]"
        >
          Your password has been updated successfully.
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard', { replace: true })}
          className="mt-6 w-full rounded-lg bg-[#0f5257] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0b3f43]"
        >
          Continue to Dashboard
        </button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Enter a new password with at least 8 characters."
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
            htmlFor="reset-password"
            className="block text-sm font-medium text-[#1a2426]"
          >
            New password
          </label>
          <input
            id="reset-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-[#dcd7cc] bg-white px-3 py-2 text-sm text-[#1a2426] placeholder-[#6b7280] focus:border-[#0f5257]"
            placeholder="At least 8 characters"
          />
        </div>

        <div>
          <label
            htmlFor="reset-confirm-password"
            className="block text-sm font-medium text-[#1a2426]"
          >
            Confirm new password
          </label>
          <input
            id="reset-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-[#dcd7cc] bg-white px-3 py-2 text-sm text-[#1a2426] placeholder-[#6b7280] focus:border-[#0f5257]"
            placeholder="Re-enter your new password"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-[#0f5257] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0b3f43] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Updating password…' : 'Update password'}
        </button>
      </form>
    </AuthLayout>
  )
}
