import { describe, expect, it } from 'vitest'
import { mapAuthError, validatePassword } from './authErrors'

describe('validatePassword', () => {
  it('rejects passwords shorter than 8 characters', () => {
    expect(validatePassword('1234567')).toContain('8 characters')
  })

  it('accepts passwords with 8 or more characters', () => {
    expect(validatePassword('12345678')).toBeNull()
  })
})

describe('mapAuthError', () => {
  it('maps invalid login credentials to a friendly message', () => {
    expect(mapAuthError({ message: 'Invalid login credentials' })).toContain(
      'Incorrect email or password'
    )
  })

  it('maps already registered email to a friendly message', () => {
    expect(mapAuthError({ message: 'User already registered' })).toContain(
      'already exists'
    )
  })

  it('maps unconfirmed email to a friendly message', () => {
    expect(mapAuthError({ message: 'Email not confirmed' })).toContain(
      'confirm your email'
    )
  })

  it('maps weak password errors to a friendly message', () => {
    expect(
      mapAuthError({ message: 'Password should be at least 6 characters.' })
    ).toContain('at least 8 characters')
  })
})
