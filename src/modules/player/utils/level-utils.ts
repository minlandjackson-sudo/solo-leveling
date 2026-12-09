/**
 * SOLO LEVELING - Player Leveling Utilities
 *
 * Pure helpers for rank/class resolution and level-progress math.
 * Used by the leveling service and store to derive display state.
 */

import { CLASS_TIERS, PLAYER_RANKS, MAX_LEVEL } from '@/modules/player/constants'
import type { LevelInfo, PlayerRank, PlayerClass } from '@/modules/player/types'
import { calculateLevelFromXP, clamp, xpRequiredForLevel } from './xp-utils'

/**
 * Computes the full leveling breakdown for a player.
 *
 * @param totalXP - Total accumulated XP
 * @returns LevelInfo with current level, progress, and thresholds
 */
export function computeLevelInfo(totalXP: number): LevelInfo {
  const level = calculateLevelFromXP(totalXP)
  const xpForCurrent = xpRequiredForLevel(level)
  const xpForNext = xpForCurrent + xpForNextLevelDelta(level)

  const isMaxLevel = level >= MAX_LEVEL
  const currentLevelXP = totalXP - xpForCurrent
  const xpToNextLevel = Math.max(xpForNext - totalXP, 0)
  const progress = xpToNextLevel === 0 ? 1 : clamp(currentLevelXP / (xpForNext - xpForCurrent), 0, 1)

  return {
    level,
    prestigeLevel: 0,
    effectiveLevel: level,
    totalXP,
    currentLevelXP,
    xpToNextLevel,
    progress,
    isMaxLevel
  }
}

/**
 * Computes the XP delta between two consecutive levels.
 *
 * @param level - Current level
 * @returns XP required to advance to the next level
 */
export function xpForNextLevelDelta(level: number): number {
  return xpRequiredForLevel(level + 1) - xpRequiredForLevel(level)
}

/**
 * Resolves the player's current rank from a level.
 *
 * @param level - Player level
 * @returns The matching rank entry or null if none apply
 */
export function resolveRank(level: number): PlayerRank | null {
  const applicable = PLAYER_RANKS.filter((r) => level >= r.minLevel)
  return applicable.length > 0 ? { ...applicable[applicable.length - 1] } : null
}

/**
 * Resolves the player's current class from a level.
 *
 * @param level - Player level
 * @returns The matching class entry or null if none apply
 */
export function resolveClass(level: number): PlayerClass | null {
  const applicable = CLASS_TIERS.filter((c) => level >= c.minLevel)
  return applicable.length > 0
    ? { id: applicable[applicable.length - 1].id, name: applicable[applicable.length - 1].name, minLevel: applicable[applicable.length - 1].minLevel }
    : null
}

/** Alias: resolves the player's current rank from a level */
export const getPlayerRank = resolveRank

/** Alias: resolves the player's current class from a level */
export const getPlayerClass = resolveClass

/** Alias: returns the next rank to achieve */
export const getNextRank = (level: number): PlayerRank | null => {
  const current = resolveRank(level)
  if (!current) return null
  const currentIndex = PLAYER_RANKS.findIndex((r) => r.id === current.id)
  const nextIndex = currentIndex + 1
  if (nextIndex >= PLAYER_RANKS.length) return null
  return PLAYER_RANKS[nextIndex]
}

/** Alias: returns the next class tier */
export const getNextClass = (level: number): (typeof CLASS_TIERS)[number] | null => {
  const current = resolveClass(level)
  if (!current) return null
  const currentIndex = CLASS_TIERS.findIndex((t) => t.id === current.id)
  const nextIndex = currentIndex + 1
  if (nextIndex >= CLASS_TIERS.length) return null
  return CLASS_TIERS[nextIndex]
}

/**
 * Computes the progress ratio (0–1) toward the next level.
 *
 * @param totalXP - Total accumulated XP
 * @param level - Current level
 * @returns Progress ratio between 0 and 1
 */
export function computeLevelProgress(totalXP: number, _level: number): number {
  const info = computeLevelInfo(totalXP)
  return info.progress
}

