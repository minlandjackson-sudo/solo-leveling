/**
 * SOLO LEVELING - Player XP Utilities
 *
 * Pure helper functions for XP math. These contain no business
 * logic or side effects — only deterministic calculations that
 * services and stores can compose.
 */

import { BASE_XP, MAX_LEVEL, XP_CURVE } from '@/modules/player/constants'

/**
 * Calculates the total XP required to reach a given level.
 * Uses an exponential curve: totalXP(level) = baseXP * (level - 1) ^ xpCurve
 *
 * @param level - Target level (>= 1)
 * @returns Total XP required to reach that level
 */
export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0
  const safeLevel = Math.min(Math.max(level, 1), MAX_LEVEL)
  return Math.floor(BASE_XP * Math.pow(safeLevel - 1, XP_CURVE))
}

/**
 * Calculates the XP required to advance from one level to the next.
 *
 * @param level - Current level
 * @returns XP needed to reach level + 1
 */
export function xpForNextLevel(level: number): number {
  return xpRequiredForLevel(level + 1) - xpRequiredForLevel(level)
}

/**
 * Derives the player level from their total XP.
 *
 * @param totalXP - Total accumulated XP
 * @returns The level the player has reached (clamped to MAX_LEVEL)
 */
export function calculateLevelFromXP(totalXP: number): number {
  let level = 1
  while (level < MAX_LEVEL && totalXP >= xpRequiredForLevel(level + 1)) {
    level++
  }
  return level
}

/**
 * Applies an XP multiplier to a base amount.
 *
 * @param baseXP - Base XP amount
 * @param multiplier - Multiplier to apply
 * @returns Rounded final XP amount
 */
export function applyXPMultiplier(baseXP: number, multiplier: number): number {
  return Math.round(baseXP * multiplier)
}

/**
 * Clamps a value between a minimum and maximum.
 *
 * @param value - Value to clamp
 * @param min - Minimum bound
 * @param max - Maximum bound
 * @returns Clamped value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** Alias: XP required to reach a given level (same as xpRequiredForLevel) */
export const xpForLevel = xpRequiredForLevel

/** Alias: total XP required to reach a given level (same as xpRequiredForLevel) */
export const totalXPForLevel = xpRequiredForLevel

