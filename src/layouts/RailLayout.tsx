/**
 * Compact rail layout: a slim icon rail instead of the full sidebar.
 */

import { Settings } from 'lucide-react'
import { APP_ROUTES } from '@/app/navigation'
import { AscendantLogo } from '@/components/brand/AscendantLogo'
import { TopBar } from '@/components/topbar'
import { IconNavButton, RouteContent, type ShellContext } from './shell'

export function RailLayout({ shell }: { shell: ShellContext }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <nav
        aria-label="Main navigation"
        className="chrome-surface z-40 flex w-[68px] flex-col items-center border-r border-border/50 py-3"
      >
        <button onClick={() => shell.go('/')} aria-label="Dashboard" className="mb-4">
          <AscendantLogo size={34} />
        </button>

        <div className="flex flex-1 flex-col items-center gap-1.5">
          {APP_ROUTES.map((route, index) => (
            <div key={route.id} className="flex flex-col items-center">
              {index > 0 && APP_ROUTES[index - 1].section !== route.section && (
                <div className="my-1.5 h-px w-6 bg-border/60" />
              )}
              <IconNavButton
                route={route}
                active={shell.currentRoute?.id === route.id}
                onClick={() => shell.go(route.path)}
              />
            </div>
          ))}
        </div>

        <button
          onClick={shell.openSettings}
          aria-label="Settings"
          title="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Settings className="h-[18px] w-[18px]" />
        </button>
      </nav>

      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar
          breadcrumbs={[{ label: shell.pageTitle, isCurrent: true }]}
          pageTitle={shell.pageTitle}
          userName={shell.displayName}
          avatar={shell.avatar}
          onSettingsClick={shell.openSettings}
          onProfileClick={shell.openProfile}
          onCommandPalette={shell.openSearch}
          onKeyboardShortcutsClick={shell.openShortcuts}
        />
        <RouteContent />
      </main>
    </div>
  )
}
