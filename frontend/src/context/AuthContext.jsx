import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser]         = useState(null)
  const [loading, setLoading]   = useState(true)
  const [isAuthReady, setIsAuthReady] = useState(false)

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
        fetchMe()
      } catch {
        logout()
      }
    } else {
      setLoading(false)
      setIsAuthReady(true)
    }
  }, [])

  const fetchMe = useCallback(async () => {
    try {
      const res = await authAPI.getMe()
      // getMe returns { success, data: { user: {...} } }
      const u = res.data.data?.user || res.data.data
      setUser(u)
      localStorage.setItem('user', JSON.stringify(u))
    } catch {
      logout()
    } finally {
      setLoading(false)
      setIsAuthReady(true)
    }
  }, [])

  const login = async (credentials) => {
    const res = await authAPI.login(credentials)
    // login returns { success, data: { token, user } }
    const { token, user: u } = res.data.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
    toast.success(`Welcome back, ${u.name}!`)
    return u
  }

  const register = async (data) => {
    const res = await authAPI.register(data)
    // register returns { success, data: { token, user } }
    const { token, user: u } = res.data.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
    toast.success('Account created successfully!')
    return u
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const updateUser = (updatedData) => {
    const updated = { ...user, ...updatedData }
    setUser(updated)
    localStorage.setItem('user', JSON.stringify(updated))
  }

  const isAdmin      = user?.role === 'admin'
  const isInstructor = user?.role === 'instructor' || isAdmin
  const isStudent    = user?.role === 'student'
  const isLoggedIn   = !!user

  return (
    <AuthContext.Provider value={{
      user, loading, isAuthReady,
      login, register, logout, fetchMe, updateUser,
      isAdmin, isInstructor, isStudent, isLoggedIn,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
