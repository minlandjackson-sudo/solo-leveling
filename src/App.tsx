/**
 * Ascendant - Root component.
 *
 * App shell (sidebar + top bar + routed content) plus the global dialogs.
 * Pages and navigation are declared in `src/app/navigation.tsx`.
 */

import { useCallback, useEffect, useMemo } from 'react'
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { APP_ROUTES, buildSidebarSections, findRoute } from '@/app/navigation'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { Sidebar } from '@/components/sidebar'
import { TopBar } from '@/components/topbar'
import { SettingsDialog } from '@/components/settings'
import { ToastViewport } from '@/components/toast'
import { SearchDialog } from '@/components/search'
import { useSettingsStore } from '@/store/settings-store'
import { useSearchStore } from '@/store/search-store'
import { useSidebarStore } from '@/store/sidebar-store'
import { usePlayer } from '@/modules/player'
import type { SidebarItem } from '@/types/sidebar'

const SIDEBAR_SECTIONS = buildSidebarSections()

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

function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile } = usePlayer()
  const openSettings = useSettingsStore((s) => s.open)
  const setSettingsPage = useSettingsStore((s) => s.setActivePage)
  const openSearch = useSearchStore((s) => s.open)
  const setActiveItem = useSidebarStore((s) => s.setActiveItem)

  useNavigationShortcuts()

  const currentRoute = useMemo(() => findRoute(location.pathname), [location.pathname])
  const pageTitle = currentRoute?.label ?? 'Not found'

  // Keep the sidebar highlight in sync with the URL, however we got here
  useEffect(() => {
    setActiveItem(currentRoute?.id ?? null)
  }, [currentRoute, setActiveItem])

  const handleItemClick = useCallback(
    (item: SidebarItem) => {
      if (item.href) navigate(item.href)
    },
    [navigate]
  )

  const handleProfileClick = useCallback(() => navigate('/player'), [navigate])

  const handleShortcutsClick = useCallback(() => {
    setSettingsPage('shortcuts')
    openSettings()
  }, [openSettings, setSettingsPage])

  const displayName = profile?.displayName ?? 'Player'
  const avatar = profile?.avatar ?? undefined

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        sections={SIDEBAR_SECTIONS}
        onItemClick={handleItemClick}
        onSettingsClick={openSettings}
        onProfileClick={handleProfileClick}
        userName={displayName}
        userAvatar={avatar}
        appName="Ascendant"
      />

      <main className="flex flex-1 flex-col overflow-auto">
        <TopBar
          breadcrumbs={[{ label: pageTitle, isCurrent: true }]}
          pageTitle={pageTitle}
          userName={displayName}
          avatar={avatar}
          onSettingsClick={openSettings}
          onProfileClick={handleProfileClick}
          onCommandPalette={openSearch}
          onKeyboardShortcutsClick={handleShortcutsClick}
          onWindowMinimize={() => window.ascendant?.window.minimize()}
          onWindowMaximize={() => window.ascendant?.window.maximize()}
          onWindowClose={() => window.ascendant?.window.close()}
        />

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-5xl">
            <Routes>
              {APP_ROUTES.map((route) => (
                <Route key={route.id} path={route.path} element={route.element} />
              ))}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
        </div>
      </main>

      <SettingsDialog />
      <SearchDialog />
      <ToastViewport />
    </div>
  )
}

function App(): JSX.Element {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  )
}

export default App
