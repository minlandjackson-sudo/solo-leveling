/**
 * SOLO LEVELING - Player XP Constants
 *
 * Configuration for the XP economy: XP sources, multipliers,
 * and per-source metadata used when awarding XP to the player.
 */

// -----------------------------------------------------------------------------
// XP Sources
// -----------------------------------------------------------------------------

/** Categories of activities that award XP */
export const XP_SOURCES = [
  { id: 'quest', name: 'Quest', baseXP: 100 },
  { id: 'daily', name: 'Daily', baseXP: 50 },
  { id: 'habit', name: 'Habit', baseXP: 25 },
  { id: 'achievement', name: 'Achievement', baseXP: 150 },
  { id: 'skill', name: 'Skill', baseXP: 75 },
  { id: 'journal', name: 'Journal', baseXP: 10 },
  { id: 'manual', name: 'Manual', baseXP: 0 }
] as const

// -----------------------------------------------------------------------------
// XP Multipliers
// -----------------------------------------------------------------------------

/** Base multiplier applied to all XP gains */
export const BASE_XP_MULTIPLIER = 1.0

/** Bonus multiplier while a daily streak is active */
export const STREAK_XP_MULTIPLIER = 1.25

/** Bonus multiplier applied during double-XP events */
export const DOUBLE_XP_MULTIPLIER = 2.0

