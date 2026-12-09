/**
 * SOLO LEVELING - Notifications Store
 *
 * Zustand store for managing in-app notifications.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Notification {
  /** Unique identifier */
  id: string
  /** Notification title */
  title: string
  /** Notification message body */
  message: string
  /** Icon type category */
  type: 'info' | 'success' | 'warning' | 'error' | 'achievement'
  /** Whether the notification has been read */
  read: boolean
  /** ISO timestamp */
  createdAt: string
  /** Optional action route */
  href?: string
}

interface NotificationsState {
  /** List of notifications (newest first) */
  notifications: Notification[]
  /** Whether the notification panel is open */
  isOpen: boolean
}

interface NotificationsActions {
  /** Add a new notification */
  addNotification: (
    notification: Omit<Notification, 'id' | 'read' | 'createdAt'>
  ) => void
  /** Mark a notification as read */
  markAsRead: (id: string) => void
  /** Mark all notifications as read */
  markAllAsRead: () => void
  /** Remove a notification */
  removeNotification: (id: string) => void
  /** Clear all notifications */
  clearAll: () => void
  /** Toggle the notification panel */
  togglePanel: () => void
  /** Set the notification panel open state */
  setPanelOpen: (open: boolean) => void
  /** Get unread count */
  getUnreadCount: () => number
}

type NotificationsStore = NotificationsState & NotificationsActions

let notificationCounter = 0

export const useNotificationsStore = create<NotificationsStore>()(
  persist(
    (set, get) => ({
      notifications: [],
      isOpen: false,

      addNotification: (notification) => {
        notificationCounter++
        const newNotification: Notification = {
          ...notification,
          id: `notif-${Date.now()}-${notificationCounter}`,
          read: false,
          createdAt: new Date().toISOString()
        }
        set((state) => ({
          notifications: [newNotification, ...state.notifications]
        }))
      },

      markAsRead: (id: string) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          )
        }))
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true }))
        }))
      },

      removeNotification: (id: string) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id)
        }))
      },

      clearAll: () => {
        set({ notifications: [] })
      },

      togglePanel: () => {
        set((state) => ({ isOpen: !state.isOpen }))
      },

      setPanelOpen: (open: boolean) => {
        set({ isOpen: open })
      },

      getUnreadCount: () => {
        return get().notifications.filter((n) => !n.read).length
      }
    }),
    {
      name: 'solo-leveling-notifications',
      partialize: (state) => ({
        notifications: state.notifications
      })
    }
  )
)