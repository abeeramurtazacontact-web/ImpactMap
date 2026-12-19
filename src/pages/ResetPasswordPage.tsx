import { CheckCircle2 } from 'lucide-react'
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
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-mint" />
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
          className="rounded-xl border border-amber/40 bg-amber/10 p-4 text-sm text-amber"
        >
          No active recovery session was found. Password reset links expire
          after a short time or can only be used once.
        </div>
        <Link to="/forgot-password" className="btn btn-primary mt-6 w-full">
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
          className="flex items-start gap-3 rounded-xl border border-mint/40 bg-accent-soft p-4"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint" strokeWidth={1.75} />
          <p className="text-sm text-heading">
            Your password has been updated successfully.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard', { replace: true })}
          className="btn btn-primary mt-6 w-full"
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
            className="rounded-xl border border-coral/40 bg-coral/10 px-3.5 py-2.5 text-sm text-coral"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="reset-password"
            className="block text-sm font-medium text-body"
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
            className="field mt-1.5"
            placeholder="At least 8 characters"
          />
        </div>

        <div>
          <label
            htmlFor="reset-confirm-password"
            className="block text-sm font-medium text-body"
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
            className="field mt-1.5"
            placeholder="Re-enter your new password"
          />
        </div>

        <button type="submit" disabled={submitting} className="btn btn-primary w-full">
          {submitting ? 'Updating password…' : 'Update password'}
        </button>
      </form>
    </AuthLayout>
  )
}
