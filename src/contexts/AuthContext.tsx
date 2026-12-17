import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import axios from 'axios'
import api, { ADMIN_TOKEN_KEY, getAdminToken } from '@/services/api'

interface AuthContextType {
  isAdmin: boolean
  // Resolves to null on success, or an error message to show.
  login: (password: string) => Promise<string | null>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => getAdminToken() !== null)

  useEffect(() => {
    // Fired by the api interceptor when the server rejects the stored password.
    const onLogout = () => setIsAdmin(false)
    window.addEventListener('aoi-admin-logout', onLogout)
    return () => window.removeEventListener('aoi-admin-logout', onLogout)
  }, [])

  const login = async (password: string): Promise<string | null> => {
    try {
      // The server checks the password; nothing is compared in the browser.
      await api.post('/auth/check', null, { headers: { Authorization: `Bearer ${password}` } })
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        return 'Password salah. Silakan coba lagi.'
      }
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        return String(err.response.data.error)
      }
      return 'Server tidak dapat dihubungi.'
    }
    localStorage.setItem(ADMIN_TOKEN_KEY, password)
    localStorage.removeItem('aoi_admin_mode') // old client-only flag
    setIsAdmin(true)
    return null
  }

  const logout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    setIsAdmin(false)
  }

  return (
    <AuthContext.Provider value={{ isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
