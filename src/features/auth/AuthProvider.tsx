import { useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { setSessionLostHandler } from '../../lib/api'
import { errorMessage } from '../../lib/errors'
import { services } from '../../services'
import type { LoginInput, User } from '../../types'

interface Auth {
  user: User | null
  ready: boolean
  login: (input: LoginInput) => Promise<void>
  logout: () => Promise<void>
  endSession: () => void
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const queryClient = useQueryClient()

  useEffect(() => {
    setSessionLostHandler(() => { queryClient.clear(); setUser(null) })
    services.auth.restore()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true))
  }, [queryClient])

  // Cached data must never leak into the next person's session.
  const endSession = () => { queryClient.clear(); setUser(null) }

  const value: Auth = {
    user,
    ready,
    endSession,
    login: async (input) => {
      const next = await services.auth.login(input)
      queryClient.clear()
      setUser(next)
    },
    logout: async () => {
      try {
        await services.auth.logout()
        endSession()
      } catch (error) {
        toast.error(errorMessage(error))
      }
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}