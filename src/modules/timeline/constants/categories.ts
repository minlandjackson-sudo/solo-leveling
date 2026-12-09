/**
 * SOLO LEVELING - Timeline Categories
 *
 * All available timeline event categories.
 * Future modules can register additional categories through the TimelineManager.
 *
 * Colors are HSL strings (without the hsl() wrapper) for dynamic styling.
 */

import type { TimelineCategory } from '../types'

// -----------------------------------------------------------------------------
// Categories
// -----------------------------------------------------------------------------

/** Default timeline event categories */
export const TIMELINE_CATEGORIES: TimelineCategory[] = [
  {
    id: 'achievement',
    name: 'Achievements',
    description: 'Badges, trophies, and achievement unlocks',
    icon: 'Trophy',
    color: '45 93% 47%'
  },
  {
    id: 'rank_up',
    name: 'Rank Ups',
    description: 'Hunter rank promotions and tier increases',
    icon: 'Crown',
    color: '270 95% 60%'
  },
  {
    id: 'level_up',
    name: 'Level Ups',
    description: 'Experience level gains and progression',
    icon: 'Zap',
    color: '199 89% 48%'
  },
  {
    id: 'goal_completion',
    name: 'Goal Completion',
    description: 'Personal and professional goal achievements',
    icon: 'Target',
    color: '25 95% 53%'
  },
  {
    id: 'project',
    name: 'Projects',
    description: 'Project milestones, updates, and completions',
    icon: 'FolderKanban',
    color: '160 84% 39%'
  },
  {
    id: 'habit',
    name: 'Habits',
    description: 'Habit streaks, check-ins, and consistency milestones',
    icon: 'Repeat',
    color: '262 83% 58%'
  },
  {
    id: 'learning',
    name: 'Learning',
    description: 'Courses, books, study sessions, and skill gains',
    icon: 'BookOpen',
    color: '199 89% 48%'
  },
  {
    id: 'journal',
    name: 'Journal',
    description: 'Daily reflections, thoughts, and diary entries',
    icon: 'ScrollText',
    color: '0 0% 65%'
  },
  {
    id: 'photo',
    name: 'Photos',
    description: 'Uploaded photos and visual memories',
    icon: 'Image',
    color: '330 81% 60%'
  },
  {
    id: 'important_event',
    name: 'Important Events',
    description: 'Significant life events and milestones',
    icon: 'Star',
    color: '45 100% 50%'
  }
] as const

// -----------------------------------------------------------------------------
// Lookup Map
// -----------------------------------------------------------------------------

/** Quick lookup map for categories by ID */
export const TIMELINE_CATEGORY_MAP: Record<string, TimelineCategory> = Object.fromEntries(
  TIMELINE_CATEGORIES.map((c) => [c.id, c])
) as Record<string, TimelineCategory>
