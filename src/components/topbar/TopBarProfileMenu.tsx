/**
 * Ascendant - Top Bar Profile Menu Component
 *
 * Profile avatar button with dropdown menu for account actions.
 */

import { useRef, useEffect } from 'react'
import { User, Settings, LogOut, HelpCircle, Keyboard } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'

interface TopBarProfileMenuProps {
  /** User display name */
  userName?: string
  /** User email */
  userEmail?: string
  /** User avatar URL */
  avatar?: string
  /** Whether the menu is open */
  isOpen: boolean
  /** Callback to toggle menu */
  onToggle: () => void
  /** Callback to close menu */
  onClose: () => void
  /** Callback when profile is clicked */
  onProfile?: () => void
  /** Callback when settings is clicked */
  onSettings?: () => void
  /** Callback when logout is clicked */
  onLogout?: () => void
  /** Callback when help is clicked */
  onHelp?: () => void
  /** Callback when keyboard shortcuts is clicked */
  onKeyboardShortcuts?: () => void
}

export function TopBarProfileMenu({
  userName = 'Player',
  userEmail,
  avatar,
  isOpen,
  onToggle,
  onClose,
  onProfile,
  onSettings,
  onLogout,
  onHelp,
  onKeyboardShortcuts
}: TopBarProfileMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  // Close menu on outside click
  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, onClose])

  // Close menu on Escape
  useEffect(() => {
    if (!isOpen) return
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  const menuItems = [
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      enabled: Boolean(onProfile),
      onClick: () => { onProfile?.(); onClose() }
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      enabled: Boolean(onSettings),
      onClick: () => { onSettings?.(); onClose() }
    },
    {
      id: 'keyboard',
      label: 'Keyboard Shortcuts',
      icon: Keyboard,
      enabled: Boolean(onKeyboardShortcuts),
      onClick: () => { onKeyboardShortcuts?.(); onClose() }
    },
    {
      id: 'help',
      label: 'Help & Support',
      icon: HelpCircle,
      enabled: Boolean(onHelp),
      onClick: () => { onHelp?.(); onClose() }
    },
    {
      id: 'logout',
      label: 'Sign Out',
      icon: LogOut,
      danger: true,
      enabled: Boolean(onLogout),
      onClick: () => { onLogout?.(); onClose() }
    }
  ].filter((item) => item.enabled)

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={onToggle}
        className={cn(
          'flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg',
          'transition-all duration-200',
          isOpen ? 'ring-2 ring-primary/50' : 'hover:bg-secondary/80'
        )}
        aria-label="Profile menu"
        title={userName}
      >
        {avatar ? (
          <img src={avatar} alt={userName} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-primary/20 text-primary">
            <User className="h-4 w-4" />
          </div>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-lg border border-border/50 bg-popover shadow-xl"
          >
            {/* User info header */}
            <div className="border-b border-border/30 px-3 py-3">
              <p className="text-sm font-medium text-foreground truncate">{userName}</p>
              {userEmail && (
                <p className="mt-0.5 text-[11px] text-muted-foreground/70 truncate">{userEmail}</p>
              )}
            </div>

            {/* Menu items */}
            <div className="py-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={item.onClick}
                  className={cn(
                    'flex w-full items-center gap-2.5 px-3 py-2 text-xs transition-colors duration-150',
                    item.danger
                      ? 'text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                  )}
                >
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}