export const MIN_PASSWORD_LENGTH = 8

export function validatePassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
  }
  return null
}

export function mapAuthError(error: unknown): string {
  const rawMessage =
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
      ? (error as { message: string }).message
      : String(error ?? '')

  const msg = rawMessage.toLowerCase()

  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.'
  }

  if (
    msg.includes('user already registered') ||
    msg.includes('already registered') ||
    msg.includes('already exists')
  ) {
    return 'An account with this email already exists. Try signing in instead.'
  }

  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email address using the link we sent you before signing in.'
  }

  if (
    msg.includes('weak password') ||
    msg.includes('password should be at least') ||
    msg.includes('password is too short')
  ) {
    return `Password is too weak. Please choose a password with at least ${MIN_PASSWORD_LENGTH} characters.`
  }

  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.'
  }

  if (msg.includes('same password') || msg.includes('different from the old password')) {
    return 'Your new password must be different from your current password.'
  }

  return rawMessage || 'Something went wrong. Please try again.'
}
