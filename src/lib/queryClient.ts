import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes (formerly cacheTime)
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
})

// Query keys factory for consistent key management
export const queryKeys = {
  // Auth
  auth: {
    user: ['auth', 'user'] as const,
    session: ['auth', 'session'] as const,
  },

  // Tickets
  tickets: {
    all: ['tickets'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.tickets.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.tickets.all, 'detail', id] as const,
    comments: (id: string) =>
      [...queryKeys.tickets.all, 'comments', id] as const,
  },

  // Documents
  documents: {
    all: ['documents'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.documents.all, 'list', filters] as const,
    detail: (id: string) =>
      [...queryKeys.documents.all, 'detail', id] as const,
    versions: (id: string) =>
      [...queryKeys.documents.all, 'versions', id] as const,
  },

  // Projects
  projects: {
    all: ['projects'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.projects.all, 'list', filters] as const,
    detail: (id: string) =>
      [...queryKeys.projects.all, 'detail', id] as const,
  },

  // Clients
  clients: {
    all: ['clients'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.clients.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.clients.all, 'detail', id] as const,
  },

  // Companies
  companies: {
    all: ['companies'] as const,
    list: () => [...queryKeys.companies.all, 'list'] as const,
    detail: (id: string) =>
      [...queryKeys.companies.all, 'detail', id] as const,
  },

  // Notifications
  notifications: {
    all: ['notifications'] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },

  // Announcements
  announcements: {
    all: ['announcements'] as const,
    list: (visibility?: string) =>
      [...queryKeys.announcements.all, 'list', visibility] as const,
    detail: (id: string) =>
      [...queryKeys.announcements.all, 'detail', id] as const,
  },

  // Analytics
  analytics: {
    dashboard: ['analytics', 'dashboard'] as const,
    tickets: (range?: string) =>
      ['analytics', 'tickets', range] as const,
    clients: (range?: string) =>
      ['analytics', 'clients', range] as const,
  },

  // Audit log
  auditLog: {
    all: ['audit-log'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.auditLog.all, 'list', filters] as const,
  },

  // Users (admin)
  users: {
    all: ['users'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.users.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.users.all, 'detail', id] as const,
  },

  // Knowledge base
  kb: {
    all: ['kb'] as const,
    articles: (category?: string) =>
      [...queryKeys.kb.all, 'articles', category] as const,
    article: (slug: string) => [...queryKeys.kb.all, 'article', slug] as const,
    search: (query: string) => [...queryKeys.kb.all, 'search', query] as const,
  },

  // Feature flags
  featureFlags: ['feature-flags'] as const,
}
