/**
 * Classic layout: full sidebar with sections and labels, top bar, content.
 */

import { buildSidebarSections } from '@/app/navigation'
import { Sidebar } from '@/components/sidebar'
import { TopBar } from '@/components/topbar'
import type { SidebarItem } from '@/types/sidebar'
import { RouteContent, type ShellContext } from './shell'

const SIDEBAR_SECTIONS = buildSidebarSections()

export function ClassicLayout({ shell }: { shell: ShellContext }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        sections={SIDEBAR_SECTIONS}
        onItemClick={(item: SidebarItem) => item.href && shell.go(item.href)}
        onSettingsClick={shell.openSettings}
        onProfileClick={shell.openProfile}
        userName={shell.displayName}
        userAvatar={shell.avatar}
        appName="Ascendant"
      />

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
