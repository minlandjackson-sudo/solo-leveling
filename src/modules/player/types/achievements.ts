/**
 * SOLO LEVELING - Player Achievement Types
 *
 * Complete type system for the Achievement System.
 * All achievement content is configuration-driven (see
 * `constants/achievements.ts`) and evaluated by the
 * `AchievementEngine` service.
 */

import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Rarity
// -----------------------------------------------------------------------------

/** Rarity tiers for achievements (mirrors the AchievementRarity enum values) */
export type AchievementRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic'

// -----------------------------------------------------------------------------
// Categories
// -----------------------------------------------------------------------------

/** Identifier for every achievement category */
export type AchievementCategoryId =
  | 'productivity'
  | 'learning'
  | 'health'
  | 'finance'
  | 'career'
  | 'creativity'
  | 'special'
  | 'hidden'

/** Metadata describing an achievement category */
export interface AchievementCategory {
  /** Unique category identifier */
  id: AchievementCategoryId
  /** Display name (e.g. 'Productivity') */
  name: string
  /** Short description of the category */
  description: string
  /** Lucide icon name for UI rendering */
  icon: string
  /** Display order (ascending) */
  order: number
}

// -----------------------------------------------------------------------------
// Difficulty & Rarity
// -----------------------------------------------------------------------------

/** Difficulty tiers affecting the effort required to unlock */
export type AchievementDifficulty = 'easy' | 'normal' | 'hard' | 'extreme'

/** Metadata for a difficulty tier */
export interface AchievementDifficultyInfo {
  id: AchievementDifficulty
  name: string
  /** XP multiplier applied to the base reward */
  xpMultiplier: number
  /** Coin multiplier applied to the base reward */
  coinMultiplier: number
  /** Tailwind-ish accent used in the UI */
  color: string
}

/** Metadata for an achievement rarity tier */
export interface AchievementRarityInfo {
  id: AchievementRarity
  name: string
  /** Order used for sorting (common → mythic) */
  order: number
  /** HSL color (no wrapper) used for borders/glow */
  color: string
}

// -----------------------------------------------------------------------------
// Events & Requirements
// -----------------------------------------------------------------------------

/** Domain event types the engine understands for progress tracking */
export type AchievementEventType =
  | 'xp'
  | 'level'
  | 'quest'
  | 'habit'
  | 'streak'
  | 'focus'
  | 'journal'
  | 'book'
  | 'task'
  | 'coin'
  | 'achievement'
  | 'custom'

/** A single requirement an achievement must satisfy to unlock */
export interface AchievementRequirement {
  /** Event type that feeds this requirement */
  type: AchievementEventType
  /** Numeric target required to satisfy the requirement */
  target: number
  /** Optional opaque key (e.g. source id) for filtering events */
  key?: string
  /** Optional label for UI (e.g. 'Complete quests') */
  label?: string
  /** Current progress (maintained by the engine at runtime) */
  current?: number
}

// -----------------------------------------------------------------------------
// Achievement Definition (Configuration)
// -----------------------------------------------------------------------------

/**
 * Configuration-driven achievement definition.
 * This is the shape authored in constants — the engine turns these
 * into runtime `Achievement` records. Everything is data-driven.
 */
export interface AchievementDefinition {
  /** Unique achievement identifier */
  id: ID
  /** Display title */
  title: string
  /** Achievement description */
  description: string
  /** Category this achievement belongs to */
  category: AchievementCategoryId
  /** Optional Lucide icon name for UI */
  icon?: string
  /** XP reward granted on unlock */
  xpReward: number
  /** Coin reward granted on unlock */
  coinReward: number
  /** Difficulty tier */
  difficulty: AchievementDifficulty
  /** Rarity tier */
  rarity: AchievementRarity
  /** Requirements that must all be satisfied to unlock */
  requirements: AchievementRequirement[]
  /** Whether this achievement is hidden until unlocked */
  isHidden: boolean
  /** Optional achievement IDs that must be unlocked first */
  prerequisites?: ID[]
  /** Optional ISO date before which this achievement cannot unlock (null = no gate) */
  unlockDate: ISODateString | null
  /** When this achievement definition was created */
  createdAt: ISODateString
}

// -----------------------------------------------------------------------------
// Runtime Achievement
// -----------------------------------------------------------------------------

/** A fully-resolved achievement available at runtime */
export interface Achievement {
  /** Unique achievement identifier */
  id: ID
  /** Display title */
  title: string
  /** Achievement description */
  description: string
  /** Category this achievement belongs to */
  category: AchievementCategoryId
  /** Optional Lucide icon name for UI */
  icon?: string
  /** XP reward granted on unlock */
  xpReward: number
  /** Coin reward granted on unlock */
  coinReward: number
  /** Difficulty tier */
  difficulty: AchievementDifficulty
  /** Rarity tier */
  rarity: AchievementRarity
  /** Requirements that must all be satisfied to unlock */
  requirements: AchievementRequirement[]
  /** Whether this achievement is hidden until unlocked */
  isHidden: boolean
  /** Optional achievement IDs that must be unlocked first */
  prerequisites: ID[]
  /** Optional ISO date before which this achievement cannot unlock */
  unlockDate: ISODateString | null
  /** When this achievement was created */
  createdAt: ISODateString
}

// -----------------------------------------------------------------------------
// Progress
// -----------------------------------------------------------------------------

/** Tracked progress toward unlocking an achievement */
export interface AchievementProgress {
  /** The achievement this progress belongs to */
  achievement: Achievement
  /** Current progress value (overall) */
  current: number
  /** Target value required to unlock */
  target: number
  /** Progress percentage (0–100) */
  percent: number
  /** Whether the achievement is unlocked */
  unlocked: boolean
  /** When the achievement was unlocked (null if locked) */
  unlockedAt: ISODateString | null
  /** Per-requirement progress snapshot */
  requirements: AchievementRequirement[]
  /** Last time this progress was updated */
  lastUpdatedAt: ISODateString | null
}

// -----------------------------------------------------------------------------
// State & Events
// -----------------------------------------------------------------------------

/** Snapshot of the player's achievement progress */
export interface AchievementState {
  /** All tracked achievements */
  achievements: Achievement[]
  /** Progress for each tracked achievement */
  progress: Record<ID, AchievementProgress>
  /** Number of unlocked achievements */
  unlockedCount: number
  /** Total number of achievements */
  totalCount: number
  /** Overall completion percentage (0–100) */
  completionPercent: number
  /** Total coins earned from achievements */
  totalCoinsEarned: number
  /** Total XP earned from achievements */
  totalXPEarned: number
}

/** Event emitted when an achievement is unlocked */
export interface AchievementUnlockEvent {
  /** The unlocked achievement */
  achievement: Achievement
  /** When it was unlocked */
  unlockedAt: ISODateString
  /** XP awarded as part of the unlock */
  xpReward: number
  /** Coins awarded as part of the unlock */
  coinReward: number
}

/** Event emitted when progress changes on an achievement */
export interface AchievementProgressEvent {
  /** The achievement being tracked */
  achievement: Achievement
  /** Updated progress */
  progress: AchievementProgress
}

