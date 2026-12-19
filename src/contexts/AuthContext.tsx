import type { User } from '@supabase/supabase-js'
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { mapAuthError, validatePassword } from '../lib/authErrors'
import { supabase } from '../lib/supabase'

export interface AuthActionResult {
  error: string | null
  needsEmailConfirmation?: boolean
}

export interface AuthContextValue {
  user: User | null
  loading: boolean
  signUp: (
    email: string,
    password: string,
    orgName: string
  ) => Promise<AuthActionResult>
  signIn: (email: string, password: string) => Promise<AuthActionResult>
  signOut: () => Promise<AuthActionResult>
  resetPassword: (email: string) => Promise<AuthActionResult>
  updatePassword: (newPassword: string) => Promise<AuthActionResult>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    let active = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setUser(data.session?.user ?? null)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setUser(null)
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async signUp(email, password, orgName) {
        const passwordError = validatePassword(password)
        if (passwordError) {
          return { error: passwordError }
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              org_name: orgName.trim(),
            },
          },
        })

        if (error) {
          return { error: mapAuthError(error) }
        }

        // Supabase returns a user with empty identities when email already exists and confirmation is enabled.
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          return {
            error:
              'An account with this email already exists. Try signing in instead.',
          }
        }

        return {
          error: null,
          needsEmailConfirmation: !data.session,
        }
      },

      async signIn(email, password) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (error) {
          return { error: mapAuthError(error) }
        }

        return { error: null }
      },

      async signOut() {
        const { error } = await supabase.auth.signOut()
        if (error) {
          return { error: mapAuthError(error) }
        }
        return { error: null }
      },

      async resetPassword(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        )

        if (error) {
          return { error: mapAuthError(error) }
        }

        return { error: null }
      },

      async updatePassword(newPassword) {
        const passwordError = validatePassword(newPassword)
        if (passwordError) {
          return { error: passwordError }
        }

        const { error } = await supabase.auth.updateUser({
          password: newPassword,
        })

        if (error) {
          return { error: mapAuthError(error) }
        }

        return { error: null }
      },
    }),
    [user, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
