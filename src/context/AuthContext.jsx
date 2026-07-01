import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

const AuthContext = createContext({
  user: null,
  session: null,
  loading: true,
  isSupabaseConfigured: true,
  signUp: async () => {},
  signIn: async () => {},
  signOut: async () => {},
})

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      // Offline/Mock simulation session recovery
      const storedSession = localStorage.getItem('mock_session')
      if (storedSession) {
        try {
          const parsed = JSON.parse(storedSession)
          setSession(parsed)
          setUser(parsed.user)
        } catch (e) {
          localStorage.removeItem('mock_session')
        }
      }
      setLoading(false)
      return
    }

    // Check active sessions
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signUp = async (email, password, fullName) => {
    if (!isSupabaseConfigured) {
      // Mock Sign Up
      const mockUsers = JSON.parse(localStorage.getItem('mock_users') || '[]')
      if (mockUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Email sudah terdaftar dalam sistem simulasi.')
      }
      const newUser = {
        id: 'mock-user-' + Math.random().toString(36).substr(2, 9),
        email: email.toLowerCase(),
        password, // plain text storage for local development mock
        user_metadata: {
          full_name: fullName,
        },
      }
      mockUsers.push(newUser)
      localStorage.setItem('mock_users', JSON.stringify(mockUsers))

      // Auto login
      const mockSession = { user: newUser, token: 'mock-jwt-token' }
      localStorage.setItem('mock_session', JSON.stringify(mockSession))
      setSession(mockSession)
      setUser(newUser)
      return { user: newUser, session: mockSession }
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })
    if (error) throw error
    return data
  }

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured) {
      // Mock Sign In
      const mockUsers = JSON.parse(localStorage.getItem('mock_users') || '[]')
      const matchedUser = mockUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      )
      if (!matchedUser) {
        throw new Error('Email atau kata sandi salah (Simulasi).')
      }
      const mockSession = { user: matchedUser, token: 'mock-jwt-token' }
      localStorage.setItem('mock_session', JSON.stringify(mockSession))
      setSession(mockSession)
      setUser(matchedUser)
      return { user: matchedUser, session: mockSession }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  }

  const signOut = async () => {
    if (!isSupabaseConfigured) {
      localStorage.removeItem('mock_session')
      setSession(null)
      setUser(null)
      return
    }

    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  const value = {
    user,
    session,
    loading,
    isSupabaseConfigured,
    signUp,
    signIn,
    signOut,
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading ? (
        children
      ) : (
        <div style={spinnerStyle}>
          <div style={loaderStyle}></div>
          <p style={{ marginTop: '1rem', fontFamily: 'Outfit, sans-serif', color: '#9ca3af' }}>Memuat Sesi...</p>
        </div>
      )}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

const spinnerStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  backgroundColor: '#0a0e1a',
}

const loaderStyle = {
  width: '48px',
  height: '48px',
  border: '5px solid #1b2641',
  borderBottomColor: '#6366f1',
  borderRadius: '50%',
  animation: 'rotation 1s linear infinite',
}

// Inject keyframe style for rotating spinner
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.innerHTML = `
    @keyframes rotation {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `
  document.head.appendChild(style)
}
