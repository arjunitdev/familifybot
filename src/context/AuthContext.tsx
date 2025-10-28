import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { Session, User, AuthError } from '@supabase/supabase-js'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'

interface AuthContextType {
  session: Session | null
  user: User | null
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  signInAsGuest: () => void
  signOut: () => Promise<void>
  loading: boolean
  error: string | null
  clearError: () => void
  isGuest: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isGuest, setIsGuest] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    // Check active sessions and subscribe to auth changes
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session:', session)
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('Auth state changed:', _event, session)
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const clearError = () => setError(null)

  const signInWithEmail = async (email: string, password: string) => {
    try {
      setLoading(true)
      clearError()
      setIsGuest(false)
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        if (error.message.includes('Email not confirmed')) {
          setError('Please verify your email before signing in. Check your inbox for the verification link.')
        } else {
          setError(error.message)
        }
        return
      }

      if (!data?.user) {
        setError('No user data received')
        return
      }

      // Navigate directly to age-group page
      navigate('/age-group')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const signUpWithEmail = async (email: string, password: string) => {
    try {
      setLoading(true)
      clearError()
      setIsGuest(false)

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin + '/auth/callback'
        }
      })

      if (error) {
        setError(error.message)
        return
      }

      if (data?.user?.identities?.length === 0) {
        setError('This email is already registered. Please sign in instead.')
        return
      }

      // Success - email verification needed
      setError('Please check your email for the verification link to complete your registration.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const signInWithGoogle = async () => {
    try {
      setLoading(true)
      clearError()
      setIsGuest(false)
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/auth/callback'
        }
      })
      if (error) throw error
      
      // Google OAuth will handle the redirect automatically
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const signInAsGuest = () => {
    setIsGuest(true)
    setUser(null)
    setSession(null)
    navigate('/age-group')
  }

  const signOut = async () => {
    try {
      setLoading(true)
      clearError()
      if (isGuest) {
        setIsGuest(false)
      } else {
        await supabase.auth.signOut()
      }
      navigate('/signin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const value = {
    session,
    user,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signInAsGuest,
    signOut,
    loading,
    error,
    clearError,
    isGuest
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
} 