'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'
import { supabase } from '@/lib/supabase'
import type { User, Session } from '@supabase/supabase-js'

// ── Auth Context Type ──
interface AuthContextType {
  user:    User | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
}

// ── Create Context ──
const AuthContext = createContext<AuthContextType>({
  user:    null,
  session: null,
  loading: true,
  signOut: async () => {},
})

// ── Hook for easy access ──
export function useAuth() {
  return useContext(AuthContext)
}

// ── Provider Component ──
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,    setUser]    = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load existing session on first render
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for login / logout events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}