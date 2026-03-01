import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, AuthState } from '@/types'
import { api } from '@/services/api'

interface AuthStore extends AuthState {
  token: string | null
  setUser: (user: User | null) => void
  setLoading: (isLoading: boolean) => void
  logout: () => Promise<void>
  // Register new user
  register: (data: {
    email: string
    password: string
    firstName: string
    lastName: string
    company?: string
    inviteToken?: string
  }) => Promise<User>
  // Login
  login: (email: string, password: string) => Promise<User>
  // Check session on load
  checkSession: () => Promise<void>
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
          isLoading: false,
        }),

      setLoading: (isLoading) => set({ isLoading }),

      logout: async () => {
        try {
          await api.logout()
        } catch {
          // Ignore logout errors
        }
        // Clear API token
        api.setToken(null)
        // Clear zustand persisted storage
        localStorage.removeItem('nexus-auth')
        // Update state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },

      register: async (data) => {
        const response = await api.register(data)

        const user: User = {
          id: response.user.id,
          email: response.user.email,
          firstName: response.user.firstName,
          lastName: response.user.lastName,
          displayName: response.user.displayName || `${response.user.firstName} ${response.user.lastName}`,
          role: response.user.role as 'client' | 'manager' | 'admin',
          status: response.user.status as 'active' | 'inactive' | 'pending',
          avatar: response.user.avatar || undefined,
          phone: response.user.phone || undefined,
          jobTitle: response.user.jobTitle || undefined,
          companyName: response.user.company || undefined,
          mfaEnabled: response.user.mfaEnabled,
          createdAt: response.user.createdAt,
          lastLoginAt: new Date().toISOString(),
        }

        set({
          user,
          token: response.token,
          isAuthenticated: true,
          isLoading: false,
        })

        return user
      },

      login: async (email, password) => {
        const response = await api.login(email, password)

        const user: User = {
          id: response.user.id,
          email: response.user.email,
          firstName: response.user.firstName,
          lastName: response.user.lastName,
          displayName: response.user.displayName || `${response.user.firstName} ${response.user.lastName}`,
          role: response.user.role as 'client' | 'manager' | 'admin',
          status: response.user.status as 'active' | 'inactive' | 'pending',
          avatar: response.user.avatar || undefined,
          phone: response.user.phone || undefined,
          jobTitle: response.user.jobTitle || undefined,
          companyName: response.user.company || undefined,
          mfaEnabled: response.user.mfaEnabled,
          createdAt: response.user.createdAt,
          lastLoginAt: new Date().toISOString(),
        }

        set({
          user,
          token: response.token,
          isAuthenticated: true,
          isLoading: false,
        })

        return user
      },

      checkSession: async () => {
        // Check token from multiple sources
        let token = api.getToken()

        // If api has no token, check zustand state
        if (!token) {
          const storeToken = get().token
          if (storeToken) {
            token = storeToken
            api.setToken(storeToken)
          }
        }

        // No token at all - just mark as not loading
        if (!token) {
          set({ isLoading: false, isAuthenticated: false, user: null })
          return
        }

        // We have a token - user is authenticated regardless of API response
        // Session can ONLY be cleared by explicit logout()
        const currentUser = get().user

        try {
          const response = await api.getMe()

          const user: User = {
            id: response.user.id,
            email: response.user.email,
            firstName: response.user.firstName,
            lastName: response.user.lastName,
            displayName: response.user.displayName || `${response.user.firstName} ${response.user.lastName}`,
            role: response.user.role as 'client' | 'manager' | 'admin',
            status: response.user.status as 'active' | 'inactive' | 'pending',
            avatar: response.user.avatar || undefined,
            phone: response.user.phone || undefined,
            jobTitle: response.user.jobTitle || undefined,
            companyName: response.user.company || undefined,
            mfaEnabled: response.user.mfaEnabled,
            createdAt: response.user.createdAt,
            lastLoginAt: response.user.lastLoginAt || undefined,
          }

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch {
          // API failed but we have token - keep session active
          // NEVER clear session here, only logout() can do that
          if (currentUser) {
            set({ isLoading: false, isAuthenticated: true })
          } else {
            // No cached user but we have token - stay authenticated
            set({ isLoading: false, isAuthenticated: true })
          }
        }
      },
    }),
    {
      name: 'nexus-auth',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<AuthStore> | undefined

        // If we have persisted data, use it immediately - no questions asked
        if (persisted?.token && persisted?.user) {
          api.setToken(persisted.token)
          return {
            ...currentState,
            token: persisted.token,
            user: persisted.user,
            isAuthenticated: true,
            isLoading: false,
          }
        }

        // Check localStorage fallback
        const storedToken = localStorage.getItem('auth_token')
        if (storedToken) {
          api.setToken(storedToken)
          return {
            ...currentState,
            token: storedToken,
            isLoading: true,
          }
        }

        // No cached auth data
        return {
          ...currentState,
          isLoading: false,
        }
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return

        // If we have token but no user, fetch user data
        if (state.token && !state.user) {
          state.checkSession()
        }
        // If we have both, do background validation but NEVER clear on error
        else if (state.token && state.user) {
          // Background validation only - errors are silently ignored
          state.checkSession().catch(() => {
            // Intentionally empty - keep cached session
          })
        }
      },
    }
  )
)
