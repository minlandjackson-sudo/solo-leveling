/**
 * SOLO LEVELING - Main Top Bar Component
 *
 * The top navigation bar containing:
 * - Breadcrumbs / Current page title
 * - Global search
 * - Quick actions
 * - Theme switcher
 * - Command palette
 * - Notifications
 * - Profile menu
 * - Window controls (Electron)
 *
 * Usage:
 * ```tsx
 * <TopBar
 *   breadcrumbs={[{ label: 'Dashboard', isCurrent: true }]}
 *   pageTitle="Dashboard"
 *   userName="Shadow Monarch"
 *   onSettingsClick={() => {}}
 * />
 * ```
 */

import { useState, useCallback } from 'react'
import { cn } from '@/utils/cn'
import { TopBarBreadcrumbs } from './TopBarBreadcrumbs'
import { TopBarSearch } from './TopBarSearch'
import { TopBarQuickActions } from './TopBarQuickActions'
import { TopBarThemeSwitcher } from './TopBarThemeSwitcher'
import { TopBarCommandPalette } from './TopBarCommandPalette'
import { TopBarNotifications } from './TopBarNotifications'
import { TopBarProfileMenu } from './TopBarProfileMenu'
import { TopBarWindowControls } from './TopBarWindowControls'
import type { BreadcrumbItem } from './TopBarBreadcrumbs'

interface TopBarProps {
  /** Breadcrumb navigation items */
  breadcrumbs?: BreadcrumbItem[]
  /** Current page title shown when no breadcrumbs */
  pageTitle?: string
  /** User display name for the profile menu */
  userName?: string
  /** User email for the profile menu */
  userEmail?: string
  /** User avatar URL */
  avatar?: string
  /** Callback when a breadcrumb is clicked */
  onBreadcrumbNavigate?: (item: BreadcrumbItem) => void
  /** Callback when search changes */
  onSearchChange?: (value: string) => void
  /** Callback when search is submitted */
  onSearchSubmit?: (value: string) => void
  /** Callback when command palette is triggered */
  onCommandPalette?: () => void
  /** Callback when profile is clicked */
  onProfileClick?: () => void
  /** Callback when settings is clicked */
  onSettingsClick?: () => void
  /** Callback when logout is clicked */
  onLogoutClick?: () => void
  /** Callback when help is clicked */
  onHelpClick?: () => void
  /** Callback when keyboard shortcuts is clicked */
  onKeyboardShortcutsClick?: () => void
  /** Callback when window minimize is clicked */
  onWindowMinimize?: () => void
  /** Callback when window maximize/restore is clicked */
  onWindowMaximize?: () => void
  /** Callback when window close is clicked */
  onWindowClose?: () => void
  /** Whether the window is maximized */
  isWindowMaximized?: boolean
  /** Whether to show window controls */
  showWindowControls?: boolean
  /** Additional CSS classes */
  className?: string
}

export function TopBar({
  breadcrumbs,
  pageTitle,
  userName,
  userEmail,
  avatar,
  onBreadcrumbNavigate,
  onSearchChange,
  onSearchSubmit,
  onCommandPalette,
  onProfileClick,
  onSettingsClick,
  onLogoutClick,
  onHelpClick,
  onKeyboardShortcutsClick,
  onWindowMinimize,
  onWindowMaximize,
  onWindowClose,
  isWindowMaximized,
  showWindowControls = false,
  className
}: TopBarProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)

  const handleProfileToggle = useCallback(() => {
    setProfileMenuOpen((prev) => !prev)
  }, [])

  const handleProfileClose = useCallback(() => {
    setProfileMenuOpen(false)
  }, [])

  return (
    <header
      className={cn(
        'flex h-14 items-center justify-between border-b border-border/30 bg-background px-4',
        'z-40',
        className
      )}
    >
      {/* Left section: Breadcrumbs or Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <TopBarBreadcrumbs
            items={breadcrumbs}
            onNavigate={onBreadcrumbNavigate}
          />
        ) : pageTitle ? (
          <h2 className="truncate text-sm font-semibold text-foreground">
            {pageTitle}
          </h2>
        ) : null}
      </div>

      {/* Right section: Actions */}
      <div className="flex items-center gap-1.5">
        {/* Global Search */}
        <TopBarSearch
          onChange={onSearchChange}
          onSubmit={onSearchSubmit}
        />

        {/* Command Palette */}
        <TopBarCommandPalette onClick={onCommandPalette} />

        {/* Divider */}
        <div className="mx-1 h-5 w-px bg-border/30" />

        {/* Quick Actions */}
        <TopBarQuickActions />

        {/* Theme Switcher */}
        <TopBarThemeSwitcher />

        {/* Notifications */}
        <TopBarNotifications />

        {/* Profile Menu */}
        <TopBarProfileMenu
          userName={userName ?? 'Player'}
          userEmail={userEmail}
          avatar={avatar}
          isOpen={profileMenuOpen}
          onToggle={handleProfileToggle}
          onClose={handleProfileClose}
          onProfile={onProfileClick}
          onSettings={onSettingsClick}
          onLogout={onLogoutClick}
          onHelp={onHelpClick}
          onKeyboardShortcuts={onKeyboardShortcutsClick}
        />

        {/* Window Controls (Electron) */}
        <TopBarWindowControls
          show={showWindowControls}
          onMinimize={onWindowMinimize}
          onMaximize={onWindowMaximize}
          onClose={onWindowClose}
          isMaximized={isWindowMaximized}
        />
      </div>
    </header>
  )
}