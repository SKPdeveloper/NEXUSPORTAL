import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Notification {
  id: string
  type: 'ticket' | 'document' | 'project' | 'announcement' | 'system'
  title: string
  message: string
  read: boolean
  createdAt: string
  link?: string
}

interface NotificationStore {
  notifications: Notification[]
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  removeNotification: (id: string) => void
  clearAll: () => void
  unreadCount: () => number
}

// Initial demo notifications
const initialNotifications: Notification[] = [
  {
    id: '1',
    type: 'ticket',
    title: 'New ticket comment',
    message: 'Maria Peterson commented on your ticket #TKT-001',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    link: '/tickets/tkt_001',
  },
  {
    id: '2',
    type: 'document',
    title: 'New document',
    message: 'Contract Q1-2026 has been uploaded',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    link: '/documents',
  },
  {
    id: '3',
    type: 'project',
    title: 'Project update',
    message: 'Website Redesign reached 75% completion',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    link: '/projects/prj_001',
  },
  {
    id: '4',
    type: 'announcement',
    title: 'Scheduled maintenance',
    message: 'Technical maintenance scheduled for this Saturday',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    link: '/announcements',
  },
  {
    id: '5',
    type: 'system',
    title: 'Welcome!',
    message: 'Your account was successfully created',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
]

let notificationId = 100

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      notifications: initialNotifications,

      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: String(++notificationId),
          read: false,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({
          notifications: [newNotification, ...state.notifications].slice(0, 50),
        }))
      },

      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }))
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }))
      },

      removeNotification: (id) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }))
      },

      clearAll: () => {
        set({ notifications: [] })
      },

      unreadCount: () => {
        return get().notifications.filter((n) => !n.read).length
      },
    }),
    {
      name: 'notifications-storage',
    }
  )
)
