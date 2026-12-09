/**
 * SOLO LEVELING - Top Bar Notifications Component
 *
 * Notification bell button with dropdown panel showing
 * recent notifications and unread count.
 */

import { useRef, useEffect } from 'react'
import { Bell, CheckCheck, X, Trash2, Info, AlertTriangle, CheckCircle, XCircle, Award } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import { useNotificationsStore } from '@/store/notifications-store'
import type { Notification } from '@/store/notifications-store'

const NOTIFICATION_ICONS = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: XCircle,
  achievement: Award
}

const NOTIFICATION_COLORS = {
  info: 'text-blue-500 bg-blue-500/10',
  success: 'text-green-500 bg-green-500/10',
  warning: 'text-yellow-500 bg-yellow-500/10',
  error: 'text-red-500 bg-red-500/10',
  achievement: 'text-purple-500 bg-purple-500/10'
}

function formatTimeAgo(isoString: string): string {
  const now = Date.now()
  const date = new Date(isoString).getTime()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(isoString).toLocaleDateString()
}

export function TopBarNotifications() {
  const {
    notifications,
    isOpen,
    togglePanel,
    setPanelOpen,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
    getUnreadCount
  } = useNotificationsStore()
  const panelRef = useRef<HTMLDivElement>(null)
  const unreadCount = getUnreadCount()

  // Close panel on outside click
  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setPanelOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, setPanelOpen])

  return (
    <div ref={panelRef} className="relative">
      <button
        onClick={togglePanel}
        className={cn(
          'relative flex h-8 w-8 items-center justify-center rounded-lg',
          'text-muted-foreground hover:text-foreground hover:bg-secondary/80',
          'transition-all duration-200',
          isOpen && 'bg-secondary text-foreground'
        )}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        title="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-lg border border-border/50 bg-popover shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/30 px-3 py-2.5">
              <span className="text-xs font-semibold text-foreground">
                Notifications
                {unreadCount > 0 && (
                  <span className="ml-1.5 text-muted-foreground">({unreadCount})</span>
                )}
              </span>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="flex h-6 items-center gap-1 rounded px-1.5 text-[10px] font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    title="Mark all as read"
                  >
                    <CheckCheck className="h-3 w-3" />
                    Read all
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    onClick={clearAll}
                    className="flex h-6 items-center gap-1 rounded px-1.5 text-[10px] font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    title="Clear all"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Notification list */}
            <div className="max-h-72 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <Bell className="h-8 w-8 text-muted-foreground/20" />
                  <p className="mt-2 text-xs text-muted-foreground/60">No notifications</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkRead={markAsRead}
                    onRemove={removeNotification}
                  />
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function NotificationItem({
  notification,
  onMarkRead,
  onRemove
}: {
  notification: Notification
  onMarkRead: (id: string) => void
  onRemove: (id: string) => void
}) {
  const Icon = NOTIFICATION_ICONS[notification.type]

  return (
    <div
      className={cn(
        'group relative flex gap-3 border-b border-border/10 px-3 py-2.5 transition-colors duration-150',
        'hover:bg-secondary/50',
        !notification.read && 'bg-primary/[0.02]'
      )}
    >
      {/* Icon */}
      <div className={cn('flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full', NOTIFICATION_COLORS[notification.type])}>
        <Icon className="h-3.5 w-3.5" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn('text-xs', notification.read ? 'text-muted-foreground' : 'text-foreground font-medium')}>
            {notification.title}
          </p>
          <span className="flex-shrink-0 text-[10px] text-muted-foreground/50">
            {formatTimeAgo(notification.createdAt)}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground/70 line-clamp-2">
          {notification.message}
        </p>
      </div>

      {/* Actions */}
      <div className="absolute right-2 top-2 hidden gap-0.5 group-hover:flex">
        {!notification.read && (
          <button
            onClick={() => onMarkRead(notification.id)}
            className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors"
            title="Mark as read"
          >
            <CheckCheck className="h-3 w-3" />
          </button>
        )}
        <button
          onClick={() => onRemove(notification.id)}
          className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors"
          title="Remove"
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      {/* Unread indicator */}
      {!notification.read && (
        <div className="absolute left-0 top-0 h-full w-0.5 rounded-r-full bg-primary/50" />
      )}
    </div>
  )
}