/**
 * Ascendant - useShell: everything a layout needs (current route, user,
 * navigation and dialog openers). Also keeps the Ctrl+1-9 shortcuts and
 * the sidebar highlight in sync with the URL.
 */

import { useCallback, useEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { APP_ROUTES, findRoute, type AppRoute } from '@/app/navigation'
import { useSettingsStore } from '@/store/settings-store'
import { useSearchStore } from '@/store/search-store'
import { useSidebarStore } from '@/store/sidebar-store'
import { usePlayer } from '@/modules/player'

/** Ctrl+1 … Ctrl+9 jump to the first nine pages */
function useNavigationShortcuts(): void {
  const navigate = useNavigate()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return
      const index = Number.parseInt(event.key, 10) - 1
      if (Number.isNaN(index) || index < 0 || index >= Math.min(9, APP_ROUTES.length)) return
      event.preventDefault()
      navigate(APP_ROUTES[index].path)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])
}

export interface ShellContext {
  currentRoute: AppRoute | undefined
  pageTitle: string
  displayName: string
  avatar: string | undefined
  go: (path: string) => void
  openSettings: () => void
  openSearch: () => void
  openShortcuts: () => void
  openProfile: () => void
}

/** Everything a layout needs; also keeps shortcuts and sidebar highlight working */
export function useShell(): ShellContext {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile } = usePlayer()
  const openSettings = useSettingsStore((s) => s.open)
  const setSettingsPage = useSettingsStore((s) => s.setActivePage)
  const openSearch = useSearchStore((s) => s.open)
  const setActiveItem = useSidebarStore((s) => s.setActiveItem)

  useNavigationShortcuts()

  const currentRoute = useMemo(() => findRoute(location.pathname), [location.pathname])

  useEffect(() => {
    setActiveItem(currentRoute?.id ?? null)
  }, [currentRoute, setActiveItem])

  const go = useCallback((path: string) => navigate(path), [navigate])
  const openProfile = useCallback(() => navigate('/player'), [navigate])
  const openShortcuts = useCallback(() => {
    setSettingsPage('shortcuts')
    openSettings()
  }, [openSettings, setSettingsPage])

  return {
    currentRoute,
    pageTitle: currentRoute?.label ?? 'Not found',
    displayName: profile?.displayName ?? 'Player',
    avatar: profile?.avatar ?? undefined,
    go,
    openSettings,
    openSearch,
    openShortcuts,
    openProfile
  }
}
