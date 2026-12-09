/**
 * Ascendant - Sidebar Footer Component
 *
 * Fixed at the bottom of the sidebar, contains:
 * - Settings shortcut
 * - Profile shortcut
 * - Collapse/expand toggle
 */

import { useCallback } from 'react'
import { motion } from 'framer-motion'
import { Settings, User, PanelLeftClose, PanelLeft, LogOut } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useSidebarStore } from '@/store/sidebar-store'

interface SidebarFooterProps {
  /** Callback when settings is clicked */
  onSettingsClick?: () => void
  /** Callback when profile is clicked */
  onProfileClick?: () => void
  /** Callback when logout is clicked */
  onLogoutClick?: () => void
  /** User display name (optional) */
  userName?: string
  /** User avatar URL (optional) */
  userAvatar?: string
}

export function SidebarFooter({
  onSettingsClick,
  onProfileClick,
  onLogoutClick,
  userName,
  userAvatar
}: SidebarFooterProps) {
  const { collapsed, toggleCollapsed } = useSidebarStore()

  const handleSettingsClick = useCallback(() => {
    onSettingsClick?.()
  }, [onSettingsClick])

  const handleProfileClick = useCallback(() => {
    onProfileClick?.()
  }, [onProfileClick])

  const handleLogoutClick = useCallback(() => {
    onLogoutClick?.()
  }, [onLogoutClick])

  return (
    <div className='mt-auto border-t border-border/30'>
      {/* User profile section */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className='px-3 py-3'
        >
          <button
            onClick={handleProfileClick}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg p-2',
              'text-sm text-muted-foreground',
              'hover:bg-secondary/80 hover:text-foreground',
              'transition-all duration-200'
            )}
          >
            {/* Avatar */}
            <div className='flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/20'>
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName ?? 'User'}
                  className='h-full w-full object-cover'
                />
              ) : (
                <User className='h-4 w-4 text-primary' />
              )}
            </div>

            {/* User info */}
            <div className='flex flex-1 flex-col items-start overflow-hidden'>
              <span className='truncate text-sm font-medium text-foreground'>
                {userName ?? 'Player'}
              </span>
              <span className='truncate text-[10px] text-muted-foreground/60'>View profile</span>
            </div>

            {/* Logout button (only when the host app supports signing out) */}
            {onLogoutClick && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleLogoutClick()
                }}
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded',
                  'text-muted-foreground/50 hover:text-destructive',
                  'hover:bg-destructive/10 transition-colors duration-200',
                  'opacity-0 group-hover:opacity-100'
                )}
                aria-label='Logout'
                title='Logout'
              >
                <LogOut className='h-3.5 w-3.5' />
              </button>
            )}
          </button>
        </motion.div>
      )}

      {/* Collapsed avatar indicator */}
      {collapsed && (
        <div className='flex justify-center py-3'>
          <button
            onClick={handleProfileClick}
            className='flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary/20 hover:bg-primary/30 transition-colors duration-200'
            title={userName ?? 'Profile'}
          >
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={userName ?? 'User'}
                className='h-full w-full object-cover'
              />
            ) : (
              <User className='h-4 w-4 text-primary' />
            )}
          </button>
        </div>
      )}

      {/* Action buttons */}
      <div
        className={cn(
          'flex items-center gap-1 border-t border-border/20 px-2 py-2',
          collapsed && 'flex-col'
        )}
      >
        {/* Settings button */}
        <button
          onClick={handleSettingsClick}
          className={cn(
            'flex items-center justify-center rounded-lg',
            'text-muted-foreground hover:text-foreground hover:bg-secondary/80',
            'transition-all duration-200',
            collapsed ? 'h-9 w-9' : 'h-8 flex-1 gap-2 px-2'
          )}
          title='Settings'
        >
          <Settings className='h-4 w-4 flex-shrink-0' />
          {!collapsed && <span className='text-xs font-medium'>Settings</span>}
        </button>

        {/* Collapse/Expand toggle */}
        <button
          onClick={toggleCollapsed}
          className={cn(
            'flex items-center justify-center rounded-lg',
            'text-muted-foreground hover:text-foreground hover:bg-secondary/80',
            'transition-all duration-200',
            collapsed ? 'h-9 w-9' : 'h-8 flex-1 gap-2 px-2'
          )}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <PanelLeft className='h-4 w-4 flex-shrink-0' />
          ) : (
            <PanelLeftClose className='h-4 w-4 flex-shrink-0' />
          )}
          {!collapsed && <span className='text-xs font-medium'>Collapse</span>}
        </button>
      </div>
    </div>
  )
}
