import { useEffect, useCallback } from 'react'
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'

/**
 * SOLO LEVELING - Root App Component
 *
 * This is the root component for the SOLO LEVELING desktop application.
 * It provides:
 * - Routing (react-router-dom with HashRouter for Electron)
 * - Player module pages (dashboard, leveling)
 * - Identity module page
 * - Real player profile data wired into Sidebar/TopBar
 * - Settings dialog, toast notifications, search dialog
 */

import {
  LayoutDashboard,
  Swords,
  Trophy,
  BookOpen,
  Brain,
  Target,
  BarChart3,
  Calendar,
  Users,
  Sparkles,
  ScrollText,
  Library,
  Gamepad2,
  Timer,
  Heart,
  Zap,
  BookMarked,
  UserCheck,
  Gem
} from 'lucide-react'
import { Sidebar } from '@/components/sidebar'
import { TopBar } from '@/components/topbar'
import { SettingsDialog } from '@/components/settings'
import { ToastViewport } from '@/components/toast'
import { SearchDialog } from '@/components/search'
import { useSettingsStore } from '@/store/settings-store'
import { usePlayer } from '@/modules/player'
import { PlayerDashboardPage } from '@/modules/player/pages'
import { PlayerLevelingPage } from '@/modules/player/pages'
import { AchievementsPage } from '@/modules/player/pages'
import { IdentityPage } from '@/modules/identity/pages'
import { CollectionsPage } from '@/modules/collections/pages'
import { CampaignsPage } from '@/modules/campaigns/pages'
import { StatisticsPage } from '@/modules/statistics/pages'
import { TimelinePage } from '@/modules/timeline/pages'
import type { SidebarSection, SidebarItem } from '@/types/sidebar'

/**
 * Navigation sections for the sidebar.
 * These are easily extensible - just add new sections or items.
 */
const NAV_SECTIONS: SidebarSection[] = [
  {
    id: 'overview',
    title: 'Overview',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        href: '/',
        shortcut: '⌘1'
      },
      {
        id: 'timeline',
        label: 'Timeline',
        icon: ScrollText,
        href: '/timeline',
        shortcut: '⌘0'
      },
      {
        id: 'player',
        label: 'Player',
        icon: UserCheck,
        href: '/player',
        shortcut: '⌘2'
      },
      {
        id: 'identity',
        label: 'Identity',
        icon: BookMarked,
        href: '/identity',
        shortcut: '⌘3'
      },
      {
        id: 'quests',
        label: 'Quests',
        icon: Swords,
        href: '/quests',
        shortcut: '⌘4',
        badge: 3
      },
      {
        id: 'achievements',
        label: 'Achievements',
        icon: Trophy,
        href: '/achievements',
        shortcut: '⌘5'
      },
      {
        id: 'collections',
        label: 'Collections',
        icon: Gem,
        href: '/collections',
        shortcut: '⌘A'
      }
    ]
  },
  {
    id: 'skills',
    title: 'Skills & Growth',
    items: [
      {
        id: 'skills-overview',
        label: 'Skill Tree',
        icon: BookOpen,
        children: [
          {
            id: 'skills-productivity',
            label: 'Productivity',
            icon: Zap,
            href: '/skills/productivity'
          },
          {
            id: 'skills-learning',
            label: 'Learning',
            icon: BookMarked,
            href: '/skills/learning'
          },
          {
            id: 'skills-fitness',
            label: 'Fitness',
            icon: Heart,
            href: '/skills/fitness'
          },
          {
            id: 'skills-creativity',
            label: 'Creativity',
            icon: Sparkles,
            href: '/skills/creativity'
          }
        ]
      },
      {
        id: 'leveling',
        label: 'Leveling',
        icon: BarChart3,
        href: '/player/leveling',
        shortcut: '⌘6'
      }
    ]
  },
  {
    id: 'content',
    title: 'Content',
    items: [
      {
        id: 'journal',
        label: 'Journal',
        icon: ScrollText,
        href: '/journal',
        shortcut: '⌘7'
      },
      {
        id: 'campaigns',
        label: 'Campaigns',
        icon: ScrollText,
        href: '/campaigns',
        shortcut: '⌘C'
      },
      {
        id: 'library',
        label: 'Library',
        icon: Library,
        children: [
          {
            id: 'library-books',
            label: 'Books',
            icon: BookOpen,
            href: '/library/books'
          },
          {
            id: 'library-articles',
            label: 'Articles',
            icon: ScrollText,
            href: '/library/articles'
          },
          {
            id: 'library-courses',
            label: 'Courses',
            icon: BookMarked,
            href: '/library/courses'
          }
        ]
      },
      {
        id: 'habits',
        label: 'Habits',
        icon: Timer,
        href: '/habits',
        shortcut: '⌘8',
        badge: 5
      },
      {
        id: 'focus',
        label: 'Focus Mode',
        icon: Target,
        href: '/focus',
        shortcut: '⌘9'
      }
    ]
  },
  {
    id: 'social',
    title: 'Social',
    items: [
      {
        id: 'party',
        label: 'Party',
        icon: Users,
        href: '/party'
      },
      {
        id: 'challenges',
        label: 'Challenges',
        icon: Gamepad2,
        href: '/challenges'
      }
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics',
    items: [
      {
        id: 'statistics',
        label: 'Statistics',
        icon: BarChart3,
        href: '/statistics'
      },
      {
        id: 'calendar',
        label: 'Calendar',
        icon: Calendar,
        href: '/calendar'
      },
      {
        id: 'ai-mentor',
        label: 'AI Mentor',
        icon: Brain,
        href: '/ai-mentor',
        badge: 'New'
      }
    ]
  }
]

/** Placeholder page for routes not yet implemented */
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This module is under construction.
      </p>
    </div>
  )
}

/** Dashboard page with player profile card */
function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, Hunter. Your journey continues.
        </p>
      </div>
      <PlayerDashboardPage />
    </div>
  )
}

/** Main app shell with sidebar + topbar + routed content */
function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile } = usePlayer()
  const { open: openSettings } = useSettingsStore()

  useEffect(() => {
    if (window.soloLeveling) {
      window.soloLeveling.app.getInfo().catch(console.error)
    }
  }, [])

  const handleItemClick = useCallback(
    (item: SidebarItem) => {
      if (item.href) {
        navigate(item.href)
      }
    },
    [navigate]
  )

  const handleSettingsClick = useCallback(() => {
    openSettings()
  }, [openSettings])

  const handleProfileClick = useCallback(() => {
    navigate('/player')
  }, [navigate])

  const handleLogoutClick = useCallback(() => {
    console.log('[App] Logout')
  }, [])

  const handleCommandPalette = useCallback(() => {
    console.log('[App] Open command palette')
  }, [])

  // Determine current page title from location
  const pageTitle = location.pathname === '/player' ? 'Player'
    : location.pathname === '/player/leveling' ? 'Leveling'
    : location.pathname === '/identity' ? 'Identity'
    : location.pathname === '/statistics' ? 'Statistics'
    : location.pathname === '/timeline' ? 'Timeline'
    : location.pathname === '/collections' ? 'Collections'
    : location.pathname === '/campaigns' ? 'Campaigns'
    : 'Dashboard'

  const displayName = profile?.displayName ?? 'Player'
  const avatar = profile?.avatar ?? undefined

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        sections={NAV_SECTIONS}
        onItemClick={handleItemClick}
        onSettingsClick={handleSettingsClick}
        onProfileClick={handleProfileClick}
        onLogoutClick={handleLogoutClick}
        userName={displayName}
        userAvatar={avatar}
        appName="SOLO LEVELING"
      />

      {/* Main Content Area */}
      <main className="flex flex-1 flex-col overflow-auto">
        {/* Top Navigation Bar */}
        <TopBar
          breadcrumbs={[{ label: pageTitle, isCurrent: true }]}
          pageTitle={pageTitle}
          userName={displayName}
          avatar={avatar}
          onSettingsClick={handleSettingsClick}
          onProfileClick={handleProfileClick}
          onLogoutClick={handleLogoutClick}
          onCommandPalette={handleCommandPalette}
          onHelpClick={() => console.log('[App] Open help')}
          onKeyboardShortcutsClick={() => console.log('[App] Show keyboard shortcuts')}
          onWindowMinimize={() => window.soloLeveling?.window.minimize()}
          onWindowMaximize={() => window.soloLeveling?.window.maximize()}
          onWindowClose={() => window.soloLeveling?.window.close()}
        />

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-5xl">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/player" element={<PlayerDashboardPage />} />
              <Route path="/player/leveling" element={<PlayerLevelingPage />} />
              <Route path="/identity" element={<IdentityPage />} />
              <Route path="/quests" element={<PlaceholderPage title="Quests" />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/campaigns" element={<CampaignsPage />} />
              <Route path="/journal" element={<PlaceholderPage title="Journal" />} />
              <Route path="/habits" element={<PlaceholderPage title="Habits" />} />
              <Route path="/focus" element={<PlaceholderPage title="Focus Mode" />} />
              <Route path="/party" element={<PlaceholderPage title="Party" />} />
              <Route path="/challenges" element={<PlaceholderPage title="Challenges" />} />
              <Route path="/statistics" element={<StatisticsPage />} />
              <Route path="/timeline" element={<TimelinePage />} />
              <Route path="/calendar" element={<PlaceholderPage title="Calendar" />} />
              <Route path="/ai-mentor" element={<PlaceholderPage title="AI Mentor" />} />
              <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
            </Routes>
          </div>
        </div>
      </main>

      {/* Settings Dialog */}
      <SettingsDialog />

      {/* Search Dialog */}
      <SearchDialog />

      {/* Toast Notifications */}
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