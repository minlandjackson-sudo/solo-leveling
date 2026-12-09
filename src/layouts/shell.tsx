/**
 * Ascendant - Shared shell pieces used by every layout.
 *
 * Layouts only decide *where* navigation and actions go. What they do
 * (routes, shortcuts, search, settings, profile) lives here once.
 */

import { useState } from 'react'
import { FocusPill } from '@/components/core/FocusPill'
import { Route, Routes, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { APP_ROUTES, type AppRoute } from '@/app/navigation'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import {
  TopBarCommandPalette,
  TopBarNotifications,
  TopBarProfileMenu,
  TopBarThemeSwitcher
} from '@/components/topbar'
import { cn } from '@/utils/cn'
import type { ShellContext } from './useShell'

export type { ShellContext }

/** Search, theme, notifications and the profile menu */
export function ShellActions({ shell, compactSearch = false }: { shell: ShellContext; compactSearch?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex items-center gap-1.5">
      <FocusPill />
      <TopBarCommandPalette onClick={shell.openSearch} iconOnly={compactSearch} />
      <div className="mx-1 h-5 w-px bg-border/40" />
      <TopBarThemeSwitcher />
      <TopBarNotifications />
      <TopBarProfileMenu
        userName={shell.displayName}
        avatar={shell.avatar}
        isOpen={menuOpen}
        onToggle={() => setMenuOpen((open) => !open)}
        onClose={() => setMenuOpen(false)}
        onProfile={shell.openProfile}
        onSettings={shell.openSettings}
        onKeyboardShortcuts={shell.openShortcuts}
      />
    </div>
  )
}

/** The routed page, with a short fade between pages */
export function RouteContent({ wide = false }: { wide?: boolean }) {
  const location = useLocation()

  return (
    <div className="app-content flex-1 overflow-y-auto" style={{ padding: 'var(--content-pad, 1.75rem)' }}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        className={cn('mx-auto', wide ? 'max-w-7xl' : 'max-w-6xl')}
      >
        <Routes location={location}>
          {APP_ROUTES.map((route) => (
            <Route key={route.id} path={route.path} element={route.element} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.div>
    </div>
  )
}

/** Icon-only navigation button with a hover label, used by the rail and the HUD dock */
export function IconNavButton({
  route,
  active,
  onClick,
  labelSide = 'right'
}: {
  route: AppRoute
  active: boolean
  onClick: () => void
  labelSide?: 'right' | 'top'
}) {
  const Icon = route.icon
  return (
    <button
      onClick={onClick}
      aria-label={route.label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
        active
          ? 'bg-primary/15 text-primary'
          : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
      )}
    >
      <Icon className="h-[18px] w-[18px]" />
      {active && (
        <motion.span
          layoutId={`nav-indicator-${labelSide}`}
          className={cn(
            'absolute rounded-full bg-primary',
            labelSide === 'right' ? '-left-[9px] h-5 w-[3px]' : '-bottom-[7px] h-[3px] w-5'
          )}
        />
      )}
      <span
        className={cn(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-border/60 bg-popover px-2 py-1 text-xs font-medium text-popover-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100',
          labelSide === 'right' ? 'left-full ml-3' : 'bottom-full mb-3'
        )}
      >
        {route.label}
        {route.badge && <span className="ml-1.5 text-[10px] text-primary">{route.badge}</span>}
      </span>
    </button>
  )
}
