/**
 * Ascendant - Navigation map.
 *
 * One list drives the sidebar, the router, page titles and the Ctrl+number
 * shortcuts. Add a page here and it shows up everywhere.
 */

import type { ComponentType, ReactElement } from 'react'
import {
  BarChart3,
  BookOpen,
  Home,
  Repeat2,
  Target,
  Timer,
  BookMarked,
  Brain,
  Gem,
  LayoutDashboard,
  ScrollText,
  Swords,
  TrendingUp,
  Trophy,
  UserCheck
} from 'lucide-react'
import { DashboardPage } from '@/app/pages/DashboardPage'
import { HomePage } from '@/modules/home/HomePage'
import { ComingSoonPage } from '@/app/pages/ComingSoonPage'
import { PlayerDashboardPage, PlayerLevelingPage, AchievementsPage } from '@/modules/player/pages'
import { IdentityPage } from '@/modules/identity/pages'
import { CollectionsPage } from '@/modules/collections/pages'
import { CampaignsPage } from '@/modules/campaigns/pages'
import { StatisticsPage } from '@/modules/statistics/pages'
import { TimelinePage } from '@/modules/timeline/pages'
import { QuestsPage } from '@/modules/quests/QuestsPage'
import { HabitsPage } from '@/modules/habits/HabitsPage'
import { FocusPage } from '@/modules/focus/FocusPage'
import { JournalPage } from '@/modules/journal/JournalPage'
import type { SidebarSection } from '@/types/sidebar'

export interface AppRoute {
  id: string
  label: string
  path: string
  icon: ComponentType<{ className?: string }>
  element: ReactElement
  /** Sidebar section this route is listed under */
  section: 'today' | 'insights' | 'character' | 'journey' | 'upcoming'
  badge?: string
}

export const APP_ROUTES: AppRoute[] = [
  {
    id: 'home',
    label: 'Home',
    path: '/',
    icon: Home,
    element: <HomePage />,
    section: 'today'
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    element: <DashboardPage />,
    section: 'today'
  },
  {
    id: 'quests',
    label: 'Quests',
    path: '/quests',
    icon: Target,
    element: <QuestsPage />,
    section: 'today'
  },
  {
    id: 'habits',
    label: 'Habits',
    path: '/habits',
    icon: Repeat2,
    element: <HabitsPage />,
    section: 'today'
  },
  {
    id: 'focus',
    label: 'Focus',
    path: '/focus',
    icon: Timer,
    element: <FocusPage />,
    section: 'today'
  },
  {
    id: 'journal',
    label: 'Journal',
    path: '/journal',
    icon: BookOpen,
    element: <JournalPage />,
    section: 'today'
  },
  {
    id: 'timeline',
    label: 'Timeline',
    path: '/timeline',
    icon: ScrollText,
    element: <TimelinePage />,
    section: 'insights'
  },
  {
    id: 'statistics',
    label: 'Statistics',
    path: '/statistics',
    icon: BarChart3,
    element: <StatisticsPage />,
    section: 'insights'
  },
  {
    id: 'player',
    label: 'Profile',
    path: '/player',
    icon: UserCheck,
    element: <PlayerDashboardPage />,
    section: 'character'
  },
  {
    id: 'leveling',
    label: 'Leveling',
    path: '/player/leveling',
    icon: TrendingUp,
    element: <PlayerLevelingPage />,
    section: 'character'
  },
  {
    id: 'achievements',
    label: 'Achievements',
    path: '/achievements',
    icon: Trophy,
    element: <AchievementsPage />,
    section: 'character'
  },
  {
    id: 'collections',
    label: 'Collections',
    path: '/collections',
    icon: Gem,
    element: <CollectionsPage />,
    section: 'character'
  },
  {
    id: 'identity',
    label: 'Identity',
    path: '/identity',
    icon: BookMarked,
    element: <IdentityPage />,
    section: 'character'
  },
  {
    id: 'campaigns',
    label: 'Campaigns',
    path: '/campaigns',
    icon: Swords,
    element: <CampaignsPage />,
    section: 'journey'
  },
  {
    id: 'ai-mentor',
    label: 'AI Mentor',
    path: '/ai-mentor',
    icon: Brain,
    element: (
      <ComingSoonPage
        title="AI Mentor"
        description="A private mentor that runs entirely on your computer. It will review your week, suggest quests and help you plan — once a local Ollama model is installed."
        icon={Brain}
      />
    ),
    section: 'upcoming',
    badge: 'Soon'
  }
]

const SECTION_TITLES: Record<AppRoute['section'], string> = {
  today: 'Today',
  insights: 'Insights',
  character: 'Character',
  journey: 'Journey',
  upcoming: 'Coming Soon'
}

/** Keyboard hint for the n-th route (Ctrl+1 … Ctrl+9) */
export function shortcutFor(index: number): string | undefined {
  return index < 9 ? `Ctrl ${index + 1}` : undefined
}

/** Sidebar sections built from the route list */
export function buildSidebarSections(): SidebarSection[] {
  const order: AppRoute['section'][] = ['today', 'insights', 'character', 'journey', 'upcoming']
  return order
    .map((section) => ({
      id: section,
      title: SECTION_TITLES[section],
      items: APP_ROUTES.filter((route) => route.section === section).map((route) => ({
        id: route.id,
        label: route.label,
        icon: route.icon,
        href: route.path,
        badge: route.badge,
        shortcut: shortcutFor(APP_ROUTES.indexOf(route))
      }))
    }))
    .filter((section) => section.items.length > 0)
}

/** Finds the route that owns a pathname */
export function findRoute(pathname: string): AppRoute | undefined {
  return APP_ROUTES.find((route) => route.path === pathname)
}
