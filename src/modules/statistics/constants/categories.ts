/**
 * SOLO LEVELING - Statistics Categories
 *
 * All available statistic categories.
 * Additional categories can be registered at runtime via the StatisticsManager.
 *
 * Colors are HSL strings (without the hsl() wrapper) for dynamic styling.
 */

import type { StatisticCategory } from '../types'

// -----------------------------------------------------------------------------
// Categories
// -----------------------------------------------------------------------------

/** Default statistic categories */
export const STATISTIC_CATEGORIES: StatisticCategory[] = [
  {
    id: 'general',
    name: 'General',
    description: 'Overall activity and engagement metrics',
    icon: 'BarChart3',
    color: '0 0% 65%'
  },
  {
    id: 'productivity',
    name: 'Productivity',
    description: 'Tasks completed, focus time, and output metrics',
    icon: 'Zap',
    color: '45 93% 47%'
  },
  {
    id: 'learning',
    name: 'Learning',
    description: 'Study time, courses completed, and knowledge gains',
    icon: 'BookOpen',
    color: '199 89% 48%'
  },
  {
    id: 'health',
    name: 'Health',
    description: 'Exercise, sleep, nutrition, and wellness data',
    icon: 'Heart',
    color: '0 84% 60%'
  },
  {
    id: 'finance',
    name: 'Finance',
    description: 'Income, expenses, savings, and financial goals',
    icon: 'Wallet',
    color: '142 71% 45%'
  },
  {
    id: 'creativity',
    name: 'Creativity',
    description: 'Creative projects, art, writing, and design work',
    icon: 'Palette',
    color: '330 81% 60%'
  },
  {
    id: 'habits',
    name: 'Habits',
    description: 'Habit streaks, completion rates, and consistency',
    icon: 'Repeat',
    color: '262 83% 58%'
  },
  {
    id: 'projects',
    name: 'Projects',
    description: 'Project progress, milestones, and completion',
    icon: 'FolderKanban',
    color: '160 84% 39%'
  },
  {
    id: 'goals',
    name: 'Goals',
    description: 'Goal progress, achievements, and milestones',
    icon: 'Target',
    color: '25 95% 53%'
  }
] as const

// -----------------------------------------------------------------------------
// Lookup Map
// -----------------------------------------------------------------------------

/** Quick lookup map for categories by ID */
export const STATISTIC_CATEGORY_MAP: Record<string, StatisticCategory> = Object.fromEntries(
  STATISTIC_CATEGORIES.map((c) => [c.id, c])
) as Record<string, StatisticCategory>
