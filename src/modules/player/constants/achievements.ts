/**
 * SOLO LEVELING - Player Achievement Constants
 *
 * Configuration-driven definitions for the Achievement System.
 * Every achievement is data: category, rewards, difficulty, rarity,
 * requirements, and visibility. The `AchievementEngine` evaluates
 * these definitions at runtime.
 */

import type { AchievementDefinition, AchievementCategory, AchievementDifficultyInfo, AchievementRarityInfo } from '../types'

// -----------------------------------------------------------------------------
// Categories
// -----------------------------------------------------------------------------

/** Categories that achievements can be grouped into */
export const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  {
    id: 'productivity',
    name: 'Productivity',
    description: 'Master focus, organization, and getting things done.',
    icon: 'Zap',
    order: 1
  },
  {
    id: 'learning',
    name: 'Learning',
    description: 'Grow your mind through reading, courses, and study.',
    icon: 'BookOpen',
    order: 2
  },
  {
    id: 'health',
    name: 'Health',
    description: 'Build strength, fitness, and wellness habits.',
    icon: 'Heart',
    order: 3
  },
  {
    id: 'finance',
    name: 'Finance',
    description: 'Take control of your money and build wealth.',
    icon: 'Wallet',
    order: 4
  },
  {
    id: 'career',
    name: 'Career',
    description: 'Advance your professional life and skills.',
    icon: 'Briefcase',
    order: 5
  },
  {
    id: 'creativity',
    name: 'Creativity',
    description: 'Express yourself through making and inventing.',
    icon: 'Sparkles',
    order: 6
  },
  {
    id: 'special',
    name: 'Special',
    description: 'Rare and unique milestones of a true Hunter.',
    icon: 'Trophy',
    order: 7
  },
  {
    id: 'hidden',
    name: 'Hidden',
    description: 'Secret achievements that reveal themselves when earned.',
    icon: 'EyeOff',
    order: 8
  }
] as const

/** Lookup map for quick category access */
export const ACHIEVEMENT_CATEGORY_MAP: Record<string, AchievementCategory> =
  ACHIEVEMENT_CATEGORIES.reduce(
    (acc, category) => {
      acc[category.id] = category
      return acc
    },
    {} as Record<string, AchievementCategory>
  )

// -----------------------------------------------------------------------------
// Rarity & Difficulty Metadata
// -----------------------------------------------------------------------------

/** Rarity tiers for achievements (order: common → mythic) */
export const ACHIEVEMENT_RARITIES: AchievementRarityInfo[] = [
  { id: 'common', name: 'Common', order: 1, color: '0 0% 70%' },
  { id: 'uncommon', name: 'Uncommon', order: 2, color: '142 71% 45%' },
  { id: 'rare', name: 'Rare', order: 3, color: '199 89% 48%' },
  { id: 'epic', name: 'Epic', order: 4, color: '262 83% 58%' },
  { id: 'legendary', name: 'Legendary', order: 5, color: '45 93% 47%' },
  { id: 'mythic', name: 'Mythic', order: 6, color: '270 95% 60%' }
] as const

/** Lookup map for rarity metadata */
export const ACHIEVEMENT_RARITY_MAP: Record<string, AchievementRarityInfo> =
  ACHIEVEMENT_RARITIES.reduce(
    (acc, rarity) => {
      acc[rarity.id] = rarity
      return acc
    },
    {} as Record<string, AchievementRarityInfo>
  )

/** Difficulty tiers for achievements */
export const ACHIEVEMENT_DIFFICULTIES: AchievementDifficultyInfo[] = [
  { id: 'easy', name: 'Easy', xpMultiplier: 1, coinMultiplier: 1, color: '0 0% 70%' },
  { id: 'normal', name: 'Normal', xpMultiplier: 1.5, coinMultiplier: 1.5, color: '199 89% 48%' },
  { id: 'hard', name: 'Hard', xpMultiplier: 2, coinMultiplier: 2, color: '25 95% 53%' },
  { id: 'extreme', name: 'Extreme', xpMultiplier: 3, coinMultiplier: 3, color: '0 84% 60%' }
] as const

/** Lookup map for difficulty metadata */
export const ACHIEVEMENT_DIFFICULTY_MAP: Record<string, AchievementDifficultyInfo> =
  ACHIEVEMENT_DIFFICULTIES.reduce(
    (acc, difficulty) => {
      acc[difficulty.id] = difficulty
      return acc
    },
    {} as Record<string, AchievementDifficultyInfo>
  )

// -----------------------------------------------------------------------------
// Default Achievements (Configuration)
// -----------------------------------------------------------------------------

const NOW = new Date().toISOString()

/**
 * Built-in achievement catalog. Register more at runtime via
 * `achievementEngine.registerAchievement(definition)`.
 */
export const DEFAULT_ACHIEVEMENTS: AchievementDefinition[] = [
  // ---------------------------------------------------------------------------
  // Productivity
  // ---------------------------------------------------------------------------
  {
    id: 'prod-first-task',
    title: 'First Steps',
    description: 'Complete your first task.',
    category: 'productivity',
    icon: 'CheckCircle2',
    xpReward: 50,
    coinReward: 10,
    difficulty: 'easy',
    rarity: 'common',
    requirements: [{ type: 'task', target: 1, label: 'Tasks completed' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'prod-ten-tasks',
    title: 'Task Master',
    description: 'Complete 10 tasks.',
    category: 'productivity',
    icon: 'ListChecks',
    xpReward: 150,
    coinReward: 40,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'task', target: 10, label: 'Tasks completed' }],
    isHidden: false,
    prerequisites: ['prod-first-task'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'prod-hundred-tasks',
    title: 'Centurion',
    description: 'Complete 100 tasks.',
    category: 'productivity',
    icon: 'Trophy',
    xpReward: 500,
    coinReward: 150,
    difficulty: 'hard',
    rarity: 'rare',
    requirements: [{ type: 'task', target: 100, label: 'Tasks completed' }],
    isHidden: false,
    prerequisites: ['prod-ten-tasks'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'prod-focus-hour',
    title: 'Deep Focus',
    description: 'Complete 1 hour of focused work.',
    category: 'productivity',
    icon: 'Timer',
    xpReward: 120,
    coinReward: 30,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'focus', target: 60, key: 'minutes', label: 'Focus minutes' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'prod-focus-marathon',
    title: 'Focus Marathon',
    description: 'Complete 20 hours of focused work.',
    category: 'productivity',
    icon: 'Flame',
    xpReward: 600,
    coinReward: 200,
    difficulty: 'hard',
    rarity: 'epic',
    requirements: [{ type: 'focus', target: 1200, key: 'minutes', label: 'Focus minutes' }],
    isHidden: false,
    prerequisites: ['prod-focus-hour'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'prod-week-streak',
    title: 'Consistent',
    description: 'Keep a 7-day productivity streak.',
    category: 'productivity',
    icon: 'CalendarCheck',
    xpReward: 300,
    coinReward: 80,
    difficulty: 'normal',
    rarity: 'rare',
    requirements: [{ type: 'streak', target: 7, key: 'productivity', label: 'Day streak' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },

  // ---------------------------------------------------------------------------
  // Learning
  // ---------------------------------------------------------------------------
  {
    id: 'learn-first-book',
    title: 'Bookworm',
    description: 'Finish reading your first book.',
    category: 'learning',
    icon: 'BookMarked',
    xpReward: 100,
    coinReward: 25,
    difficulty: 'easy',
    rarity: 'common',
    requirements: [{ type: 'book', target: 1, label: 'Books finished' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'learn-ten-books',
    title: 'Scholar',
    description: 'Finish reading 10 books.',
    category: 'learning',
    icon: 'Library',
    xpReward: 400,
    coinReward: 120,
    difficulty: 'hard',
    rarity: 'epic',
    requirements: [{ type: 'book', target: 10, label: 'Books finished' }],
    isHidden: false,
    prerequisites: ['learn-first-book'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'learn-first-course',
    title: 'Student',
    description: 'Complete your first course.',
    category: 'learning',
    icon: 'GraduationCap',
    xpReward: 150,
    coinReward: 40,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'quest', target: 1, key: 'course', label: 'Courses completed' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'learn-study-hours',
    title: 'Dedicated Learner',
    description: 'Accumulate 10 hours of study.',
    category: 'learning',
    icon: 'Brain',
    xpReward: 300,
    coinReward: 90,
    difficulty: 'normal',
    rarity: 'rare',
    requirements: [{ type: 'custom', target: 600, key: 'study_minutes', label: 'Study minutes' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },

  // ---------------------------------------------------------------------------
  // Health
  // ---------------------------------------------------------------------------
  {
    id: 'health-first-workout',
    title: 'Awakening',
    description: 'Complete your first workout.',
    category: 'health',
    icon: 'Dumbbell',
    xpReward: 80,
    coinReward: 20,
    difficulty: 'easy',
    rarity: 'common',
    requirements: [{ type: 'habit', target: 1, key: 'workout', label: 'Workouts' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'health-thirty-workouts',
    title: 'Beast Mode',
    description: 'Complete 30 workouts.',
    category: 'health',
    icon: 'Activity',
    xpReward: 450,
    coinReward: 140,
    difficulty: 'hard',
    rarity: 'epic',
    requirements: [{ type: 'habit', target: 30, key: 'workout', label: 'Workouts' }],
    isHidden: false,
    prerequisites: ['health-first-workout'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'health-hydrated-week',
    title: 'Hydrated',
    description: 'Log water intake for 7 days in a row.',
    category: 'health',
    icon: 'Droplets',
    xpReward: 120,
    coinReward: 35,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'streak', target: 7, key: 'water', label: 'Water streak' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'health-sleep-eight',
    title: 'Well Rested',
    description: 'Log 8 hours of sleep in a single night.',
    category: 'health',
    icon: 'Moon',
    xpReward: 90,
    coinReward: 25,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'custom', target: 480, key: 'sleep_minutes', label: 'Sleep minutes' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },

  // ---------------------------------------------------------------------------
  // Finance
  // ---------------------------------------------------------------------------
  {
    id: 'fin-first-save',
    title: 'First Coin',
    description: 'Save your first 100 coins.',
    category: 'finance',
    icon: 'Coins',
    xpReward: 80,
    coinReward: 20,
    difficulty: 'easy',
    rarity: 'common',
    requirements: [{ type: 'coin', target: 100, key: 'saved', label: 'Coins saved' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'fin-budget-week',
    title: 'Budgeter',
    description: 'Track your budget for 7 consecutive days.',
    category: 'finance',
    icon: 'PieChart',
    xpReward: 150,
    coinReward: 45,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'streak', target: 7, key: 'budget', label: 'Budget streak' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'fin-save-thousand',
    title: 'Treasure Hunter',
    description: 'Save 1,000 coins.',
    category: 'finance',
    icon: 'Vault',
    xpReward: 500,
    coinReward: 200,
    difficulty: 'hard',
    rarity: 'epic',
    requirements: [{ type: 'coin', target: 1000, key: 'saved', label: 'Coins saved' }],
    isHidden: false,
    prerequisites: ['fin-first-save'],
    unlockDate: null,
    createdAt: NOW
  },

  // ---------------------------------------------------------------------------
  // Career
  // ---------------------------------------------------------------------------
  {
    id: 'career-first-project',
    title: 'Initiate',
    description: 'Complete your first career project.',
    category: 'career',
    icon: 'FolderCheck',
    xpReward: 100,
    coinReward: 30,
    difficulty: 'easy',
    rarity: 'common',
    requirements: [{ type: 'quest', target: 1, key: 'project', label: 'Projects completed' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'career-five-projects',
    title: 'Rising Star',
    description: 'Complete 5 career projects.',
    category: 'career',
    icon: 'Rocket',
    xpReward: 350,
    coinReward: 110,
    difficulty: 'hard',
    rarity: 'rare',
    requirements: [{ type: 'quest', target: 5, key: 'project', label: 'Projects completed' }],
    isHidden: false,
    prerequisites: ['career-first-project'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'career-skill-upgrade',
    title: 'Skill Up',
    description: 'Level up a career skill to rank 5.',
    category: 'career',
    icon: 'TrendingUp',
    xpReward: 200,
    coinReward: 60,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'custom', target: 5, key: 'skill_rank', label: 'Skill rank' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },

  // ---------------------------------------------------------------------------
  // Creativity
  // ---------------------------------------------------------------------------
  {
    id: 'crea-first-piece',
    title: 'Creator',
    description: 'Create your first original piece.',
    category: 'creativity',
    icon: 'Paintbrush',
    xpReward: 80,
    coinReward: 20,
    difficulty: 'easy',
    rarity: 'common',
    requirements: [{ type: 'task', target: 1, key: 'creative', label: 'Creative pieces' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'crea-ten-pieces',
    title: 'Artist',
    description: 'Create 10 original pieces.',
    category: 'creativity',
    icon: 'Palette',
    xpReward: 320,
    coinReward: 100,
    difficulty: 'hard',
    rarity: 'rare',
    requirements: [{ type: 'task', target: 10, key: 'creative', label: 'Creative pieces' }],
    isHidden: false,
    prerequisites: ['crea-first-piece'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'crea-journal-days',
    title: 'Chronicler',
    description: 'Write in your journal for 14 days.',
    category: 'creativity',
    icon: 'NotebookPen',
    xpReward: 250,
    coinReward: 70,
    difficulty: 'normal',
    rarity: 'rare',
    requirements: [{ type: 'journal', target: 14, label: 'Journal days' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },

  // ---------------------------------------------------------------------------
  // Special
  // ---------------------------------------------------------------------------
  {
    id: 'spec-first-achievement',
    title: 'Achievement Unlocked',
    description: 'Unlock your very first achievement.',
    category: 'special',
    icon: 'Medal',
    xpReward: 100,
    coinReward: 25,
    difficulty: 'easy',
    rarity: 'common',
    requirements: [{ type: 'achievement', target: 1, label: 'Achievements unlocked' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'spec-ten-achievements',
    title: 'Collector',
    description: 'Unlock 10 achievements.',
    category: 'special',
    icon: 'BadgeCheck',
    xpReward: 400,
    coinReward: 120,
    difficulty: 'normal',
    rarity: 'rare',
    requirements: [{ type: 'achievement', target: 10, label: 'Achievements unlocked' }],
    isHidden: false,
    prerequisites: ['spec-first-achievement'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'spec-twenty-five',
    title: 'Hunter of Feats',
    description: 'Unlock 25 achievements.',
    category: 'special',
    icon: 'Trophy',
    xpReward: 1000,
    coinReward: 350,
    difficulty: 'hard',
    rarity: 'epic',
    requirements: [{ type: 'achievement', target: 25, label: 'Achievements unlocked' }],
    isHidden: false,
    prerequisites: ['spec-ten-achievements'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'spec-fifty',
    title: 'Legend',
    description: 'Unlock 50 achievements.',
    category: 'special',
    icon: 'Crown',
    xpReward: 2500,
    coinReward: 800,
    difficulty: 'extreme',
    rarity: 'legendary',
    requirements: [{ type: 'achievement', target: 50, label: 'Achievements unlocked' }],
    isHidden: false,
    prerequisites: ['spec-twenty-five'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'spec-level-ten',
    title: 'Double Digits',
    description: 'Reach level 10.',
    category: 'special',
    icon: 'Shield',
    xpReward: 300,
    coinReward: 80,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'level', target: 10, label: 'Player level' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'spec-level-fifty',
    title: 'Veteran',
    description: 'Reach level 50.',
    category: 'special',
    icon: 'Star',
    xpReward: 1200,
    coinReward: 400,
    difficulty: 'hard',
    rarity: 'epic',
    requirements: [{ type: 'level', target: 50, label: 'Player level' }],
    isHidden: false,
    prerequisites: ['spec-level-ten'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'spec-level-hundred',
    title: 'Monarch',
    description: 'Reach level 100.',
    category: 'special',
    icon: 'Crown',
    xpReward: 5000,
    coinReward: 1500,
    difficulty: 'extreme',
    rarity: 'mythic',
    requirements: [{ type: 'level', target: 100, label: 'Player level' }],
    isHidden: false,
    prerequisites: ['spec-level-fifty'],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'spec-xp-thousand',
    title: 'Mana Surge',
    description: 'Earn a total of 1,000 XP.',
    category: 'special',
    icon: 'Zap',
    xpReward: 200,
    coinReward: 60,
    difficulty: 'normal',
    rarity: 'uncommon',
    requirements: [{ type: 'xp', target: 1000, label: 'Total XP earned' }],
    isHidden: false,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },

  // ---------------------------------------------------------------------------
  // Hidden
  // ---------------------------------------------------------------------------
  {
    id: 'hid-night-owl',
    title: 'Night Owl',
    description: 'Complete a task between midnight and 5 AM.',
    category: 'hidden',
    icon: 'MoonStar',
    xpReward: 150,
    coinReward: 50,
    difficulty: 'normal',
    rarity: 'rare',
    requirements: [{ type: 'custom', target: 1, key: 'night_task', label: 'Late-night tasks' }],
    isHidden: true,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'hid-early-bird',
    title: 'Early Bird',
    description: 'Complete a task before 6 AM.',
    category: 'hidden',
    icon: 'Sunrise',
    xpReward: 150,
    coinReward: 50,
    difficulty: 'normal',
    rarity: 'rare',
    requirements: [{ type: 'custom', target: 1, key: 'early_task', label: 'Early-morning tasks' }],
    isHidden: true,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'hid-perfect-week',
    title: 'Flawless Week',
    description: 'Complete every planned task for 7 days straight.',
    category: 'hidden',
    icon: 'Gem',
    xpReward: 800,
    coinReward: 250,
    difficulty: 'hard',
    rarity: 'legendary',
    requirements: [{ type: 'custom', target: 7, key: 'perfect_day', label: 'Perfect days' }],
    isHidden: true,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  },
  {
    id: 'hid-quest-explorer',
    title: 'Explorer',
    description: 'Complete one quest of every type.',
    category: 'hidden',
    icon: 'Compass',
    xpReward: 500,
    coinReward: 150,
    difficulty: 'hard',
    rarity: 'epic',
    requirements: [{ type: 'custom', target: 1, key: 'all_quest_types', label: 'Quest variety' }],
    isHidden: true,
    prerequisites: [],
    unlockDate: null,
    createdAt: NOW
  }
]

/** Helper: convenience export for the map of achievements by id */
export const ACHIEVEMENT_DEFINITION_MAP: Record<string, AchievementDefinition> =
  DEFAULT_ACHIEVEMENTS.reduce(
    (acc, achievement) => {
      acc[achievement.id] = achievement
      return acc
    },
    {} as Record<string, AchievementDefinition>
  )

