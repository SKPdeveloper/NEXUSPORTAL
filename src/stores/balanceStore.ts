import { create } from 'zustand';
import { api } from '../services/api';

// Transaction types
export type TransactionType = 'deposit' | 'purchase' | 'refund' | 'project_reserve' | 'project_release';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  relatedId?: string;
  createdAt: string;
}

export interface ClientBalance {
  clientId: string;
  totalDeposits: number;
  totalUsed: number;
  totalReserved: number;
  available: number;
}

interface BalanceStore {
  balance: number;
  totalDeposited: number;
  totalSpent: number;
  totalRefunded: number;
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;

  // Fetch balance from API
  fetchBalance: () => Promise<void>;

  // Add deposit
  addDeposit: (amount: number, description: string) => Promise<void>;

  // Get client balance (for compatibility)
  getClientBalance: (clientId: string) => ClientBalance;

  // Check if can afford
  canAfford: (amount: number) => boolean;

  // Get transaction history
  getClientTransactions: (clientId: string) => Transaction[];
}

export const useBalanceStore = create<BalanceStore>((set, get) => ({
  balance: 0,
  totalDeposited: 0,
  totalSpent: 0,
  totalRefunded: 0,
  transactions: [],
  isLoading: false,
  error: null,

  fetchBalance: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getWallet();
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
          relatedId: t.orderId || t.projectId || undefined,
          createdAt: t.createdAt,
        })),
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addDeposit: async (amount, description) => {
    try {
      await api.deposit(amount, description);
      await get().fetchBalance();
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  getClientBalance: (_clientId) => {
    const state = get();
    return {
      clientId: _clientId,
      totalDeposits: state.totalDeposited,
      totalUsed: state.totalSpent,
      totalReserved: 0,
      available: state.balance,
    };
  },

  canAfford: (amount) => {
    return get().balance >= amount;
  },

  getClientTransactions: (_clientId) => {
    return get().transactions;
  },
}));

// Format amount
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Helper function to parse budget from text
export function parseBudget(budgetStr: string): number {
  if (!budgetStr) return 0;
  const cleaned = budgetStr.replace(/[$€,\s]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}
