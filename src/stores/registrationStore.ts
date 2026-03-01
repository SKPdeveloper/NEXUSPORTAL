import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { RegistrationRequestStatus } from '@/types'

export interface PendingUser {
  id: string
  firstName: string
  lastName: string
  email: string
  company: string
  password: string // In production — hash this!
  status: RegistrationRequestStatus
  createdAt: string
  reviewedBy?: string
  reviewedAt?: string
  rejectionReason?: string
}

interface RegistrationStore {
  pendingUsers: PendingUser[]

  // Add new request (create pending user)
  addRequest: (data: Omit<PendingUser, 'id' | 'status' | 'createdAt'>) => PendingUser

  // Get user by ID
  getUser: (id: string) => PendingUser | undefined

  // Get user by email
  getUserByEmail: (email: string) => PendingUser | undefined

  // Get users by status
  getUsersByStatus: (status: RegistrationRequestStatus) => PendingUser[]

  // Approve user
  approveUser: (id: string, reviewedBy: string) => void

  // Reject user
  rejectUser: (id: string, reviewedBy: string, reason?: string) => void

  // Delete user
  deleteUser: (id: string) => void

  // Count of pending users
  getPendingCount: () => number

  // Validate login
  validateLogin: (email: string, password: string) => PendingUser | null
}

function generateId(): string {
  return `USR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

export const useRegistrationStore = create<RegistrationStore>()(
  persist(
    (set, get) => ({
      pendingUsers: [],

      addRequest: (data) => {
        // Check if email already exists
        const existing = get().pendingUsers.find((u) => u.email === data.email)
        if (existing) {
          throw new Error('Email already registered')
        }

        const newUser: PendingUser = {
          ...data,
          id: generateId(),
          status: 'pending',
          createdAt: new Date().toISOString(),
        }

        set((state) => ({
          pendingUsers: [newUser, ...state.pendingUsers],
        }))

        return newUser
      },

      getUser: (id) => {
        return get().pendingUsers.find((u) => u.id === id)
      },

      getUserByEmail: (email) => {
        return get().pendingUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())
      },

      getUsersByStatus: (status) => {
        return get().pendingUsers.filter((u) => u.status === status)
      },

      approveUser: (id, reviewedBy) => {
        set((state) => ({
          pendingUsers: state.pendingUsers.map((u) =>
            u.id === id
              ? {
                  ...u,
                  status: 'approved' as const,
                  reviewedBy,
                  reviewedAt: new Date().toISOString(),
                }
              : u
          ),
        }))
      },

      rejectUser: (id, reviewedBy, reason) => {
        set((state) => ({
          pendingUsers: state.pendingUsers.map((u) =>
            u.id === id
              ? {
                  ...u,
                  status: 'rejected' as const,
                  reviewedBy,
                  reviewedAt: new Date().toISOString(),
                  rejectionReason: reason,
                }
              : u
          ),
        }))
      },

      deleteUser: (id) => {
        set((state) => ({
          pendingUsers: state.pendingUsers.filter((u) => u.id !== id),
        }))
      },

      getPendingCount: () => {
        return get().pendingUsers.filter((u) => u.status === 'pending').length
      },

      validateLogin: (email, password) => {
        const user = get().pendingUsers.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        )
        return user || null
      },
    }),
    {
      name: 'registration-storage',
    }
  )
)
