import { create } from 'zustand'
import { api } from '@/services/api'

// Transaction types
export type TransactionType = 'deposit' | 'purchase' | 'refund' | 'project_reserve' | 'project_release'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  description: string
  orderId?: string | null
  projectId?: string | null
  createdAt: string
}

interface WalletState {
  balance: number
  totalDeposited: number
  totalSpent: number
  totalRefunded: number
  transactions: Transaction[]
  isLoading: boolean
  error: string | null
}

interface WalletStore extends WalletState {
  // Fetch wallet data from server
  fetchWallet: () => Promise<void>
  // Fetch balance only
  fetchBalance: () => Promise<number>
  // Deposit to balance
  deposit: (amount: number, description?: string) => Promise<void>
  // Clear error
  clearError: () => void
  // Reset state
  reset: () => void
}

const initialState: WalletState = {
  balance: 0,
  totalDeposited: 0,
  totalSpent: 0,
  totalRefunded: 0,
  transactions: [],
  isLoading: false,
  error: null,
}

export const useWalletStore = create<WalletStore>((set, get) => ({
  ...initialState,

  fetchWallet: async () => {
    set({ isLoading: true, error: null })

    try {
      const data = await api.getWallet()

      set({
        balance: data.balance,
        totalDeposited: data.totalDeposited,
        totalSpent: data.totalSpent,
        totalRefunded: data.totalRefunded,
        transactions: data.transactions.map((t) => ({
          id: t.id,
          type: t.type as TransactionType,
          amount: t.amount,
          description: t.description,
          orderId: t.orderId,
          projectId: t.projectId,
          createdAt: t.createdAt,
        })),
        isLoading: false,
      })
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Failed to load wallet',
        isLoading: false,
      })
    }
  },

  fetchBalance: async () => {
    try {
      const data = await api.getWalletBalance()
      set({ balance: data.balance })
      return data.balance
    } catch (e) {
      return get().balance
    }
  },

  deposit: async (amount, description) => {
    set({ isLoading: true, error: null })

    try {
      const data = await api.deposit(amount, description)

      // Update balance and add transaction
      set((state) => ({
        balance: data.newBalance,
        totalDeposited: state.totalDeposited + amount,
        transactions: [
          {
            id: data.transaction.id,
            type: 'deposit' as TransactionType,
            amount: data.transaction.amount,
            description: data.transaction.description,
            createdAt: data.transaction.createdAt,
          },
          ...state.transactions,
        ],
        isLoading: false,
      }))
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Failed to deposit',
        isLoading: false,
      })
      throw e
    }
  },

  clearError: () => set({ error: null }),

  reset: () => set(initialState),
}))
