import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js'
import { supabase, supabaseConfigurationMessage } from '../lib/supabase'

type AuthContextValue = {
  configured: boolean
  configurationMessage: string | null
  isLoading: boolean
  session: Session | null
  user: User | null
  recoveryRequested: boolean
  authError: string | null
  signOut: () => Promise<string | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(supabase))
  const [recoveryRequested, setRecoveryRequested] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false)
      return
    }

    let active = true
    const onAuthEvent = (event: AuthChangeEvent, nextSession: Session | null) => {
      if (!active) return
      setSession(nextSession)
      setIsLoading(false)
      setAuthError(null)
      if (event === 'PASSWORD_RECOVERY') setRecoveryRequested(true)
      if (event === 'SIGNED_OUT') setRecoveryRequested(false)
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange(onAuthEvent)

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      setSession(data.session)
      setAuthError(error?.message ?? null)
      setIsLoading(false)
    }).catch(() => {
      if (!active) return
      setAuthError('KURU could not check your sign in session. Refresh the page and try again.')
      setIsLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    configured: supabase !== null,
    configurationMessage: supabaseConfigurationMessage,
    isLoading,
    session,
    user: session?.user ?? null,
    recoveryRequested,
    authError,
    signOut: async () => {
      if (!supabase) return supabaseConfigurationMessage
      const { error } = await supabase.auth.signOut()
      return error?.message ?? null
    },
  }), [authError, isLoading, recoveryRequested, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
