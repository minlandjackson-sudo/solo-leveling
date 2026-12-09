/**
 * SOLO LEVELING - Player Leveling Types
 *
 * Level, XP threshold, prestige, milestone, and reward types
 * for the leveling system.
 */

import type { ID, ISODateString } from '@/types'
import type { RankAnimation, RankBadgeConfig } from './player'

// -----------------------------------------------------------------------------
// Level Info
// -----------------------------------------------------------------------------

/** Computed leveling information for a player */
export interface LevelInfo {
  /** Current level (before prestige) */
  level: number
  /** Prestige level (0 = no prestige) */
  prestigeLevel: number
  /** Effective level including prestige bonuses */
  effectiveLevel: number
  /** Total XP accumulated */
  totalXP: number
  /** XP accumulated within the current level */
  currentLevelXP: number
  /** XP required to advance to the next level */
  xpToNextLevel: number
  /** Progress toward the next level (0–1) */
  progress: number
  /** Whether the player is at the level cap */
  isMaxLevel: boolean
}

// -----------------------------------------------------------------------------
// Prestige
// -----------------------------------------------------------------------------

/** Prestige configuration */
export interface PrestigeConfig {
  /** Whether prestige is enabled */
  enabled: boolean
  /** Maximum prestige level */
  maxPrestige: number
  /** Whether XP resets on prestige */
  xpResetOnPrestige: boolean
  /** Bonus multiplier per prestige level */
  bonusPerPrestige: number
  /** Minimum level required to prestige */
  minLevelToPrestige: number
}

/** Current prestige state */
export interface PrestigeState {
  /** Current prestige level (0 = no prestige) */
  level: number
  /** Total prestige points earned */
  totalPrestigePoints: number
  /** Whether player can currently prestige */
  canPrestige: boolean
  /** Bonus multiplier from prestige */
  bonusMultiplier: number
  /** When the last prestige occurred */
  lastPrestigeAt: ISODateString | null
}

/** Event emitted when a player prestiges */
export interface PrestigeEvent {
  previousPrestigeLevel: number
  newPrestigeLevel: number
  bonusMultiplier: number
  xpReset: boolean
  at: ISODateString
}

// -----------------------------------------------------------------------------
// Level History
// -----------------------------------------------------------------------------

/** Entry in the level history */
export interface LevelHistoryEntry {
  /** Unique identifier */
  id: ID
  /** Previous level */
  previousLevel: number
  /** New level after gain */
  newLevel: number
  /** Levels gained in this event */
  levelsGained: number
  /** XP that triggered this level-up */
  xpGained: number
  /** Whether this was a prestige reset */
  isPrestige: boolean
  /** Timestamp */
  createdAt: ISODateString
}

// -----------------------------------------------------------------------------
// Milestones
// -----------------------------------------------------------------------------

/** A milestone definition */
export interface Milestone {
  /** Unique identifier */
  id: ID
  /** Display name */
  name: string
  /** Description */
  description: string
  /** Level requirement */
  level: number
  /** Prestige requirement (0 = any) */
  prestigeLevel: number
  /** Reward associated with this milestone */
  reward?: LevelReward
  /** Whether this milestone has been unlocked */
  unlocked: boolean
  /** When it was unlocked */
  unlockedAt: ISODateString | null
}

/** Milestone check result */
export interface MilestoneCheckResult {
  /** The milestone that was triggered */
  milestone: Milestone
  /** Whether it was newly unlocked */
  newlyUnlocked: boolean
}

// -----------------------------------------------------------------------------
// Rewards
// -----------------------------------------------------------------------------

/** Reward types that can be unlocked */
export type RewardType = 'xp' | 'cosmetic' | 'title' | 'skill-point' | 'prestige-point'

/** A level reward */
export interface LevelReward {
  /** Unique identifier */
  id: ID
  /** Display name */
  name: string
  /** Description */
  description: string
  /** Reward type */
  type: RewardType
  /** Reward value/amount */
  value: number | string
  /** Whether this reward has been claimed */
  claimed: boolean
  /** When it was claimed */
  claimedAt: ISODateString | null
}

/** Reward claim result */
export interface RewardClaimResult {
  /** The reward that was claimed */
  reward: LevelReward
  /** Whether it was successfully claimed */
  success: boolean
  /** Message describing the result */
  message: string
}

// -----------------------------------------------------------------------------
// Rank & Class Progression
// -----------------------------------------------------------------------------

/** Result of evaluating a player's current rank */
export interface RankInfo {
  /** Current rank */
  current: PlayerRankLike
  /** Next rank to be achieved (null at max) */
  next: PlayerRankLike | null
  /** Progress toward the next rank (0–1) */
  progress: number
}

/** Structural contract for a rank entry */
export interface PlayerRankLike {
  id: ID
  name: string
  minLevel: number
  description: string
  requirements: string[]
  rewards: string[]
  unlocks: string[]
  rankColor: string
  rankTheme: string
  rankAnimation: RankAnimation
  badge: RankBadgeConfig
}

// -----------------------------------------------------------------------------
// Level Up Event
// -----------------------------------------------------------------------------

/** Payload emitted when a player levels up */
export interface LevelUpEvent {
  /** Previous level before the gain */
  previousLevel: number
  /** New level after the gain */
  newLevel: number
  /** Number of levels gained in a single operation */
  levelsGained: number
  /** Whether the player hit the level cap */
  reachedMaxLevel: boolean
  /** The transaction that caused the level-up */
  transaction: {
    id: ID
    amount: number
    source: { id: string; name: string }
  }
  /** Timestamp */
  at: ISODateString
}

