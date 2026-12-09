/**
 * SOLO LEVELING - Player Formatting Utilities
 *
 * Pure formatting helpers for displaying player data.
 * No business logic — only presentational string conversion.
 */

/**
 * Formats a numeric XP value with locale-aware thousands separators.
 *
 * @example
 * formatXP(12500) // → '12,500 XP'
 *
 * @param xp - XP value to format
 * @param locale - Locale for number formatting
 * @returns Formatted XP string
 */
export function formatXP(xp: number, locale = 'en-US'): string {
  return `${xp.toLocaleString(locale)} XP`
}

/**
 * Formats a progress ratio as a percentage string.
 *
 * @example
 * formatProgress(0.375) // → '37.5%'
 *
 * @param ratio - Progress ratio (0–1)
 * @param digits - Number of decimal places
 * @returns Formatted percentage string
 */
export function formatProgress(ratio: number, digits = 1): string {
  const percent = Math.max(0, Math.min(1, ratio)) * 100
  return `${percent.toFixed(digits)}%`
}

/**
 * Formats a level number with ordinal suffix.
 *
 * @example
 * formatLevelOrdinal(21) // → '21st'
 *
 * @param level - Level number
 * @returns Ordinal string
 */
export function formatLevelOrdinal(level: number): string {
  const remainder10 = level % 10
  const remainder100 = level % 100
  if (remainder10 === 1 && remainder100 !== 11) return `${level}st`
  if (remainder10 === 2 && remainder100 !== 12) return `${level}nd`
  if (remainder10 === 3 && remainder100 !== 13) return `${level}rd`
  return `${level}th`
}

/** Alias: formats a level number (same as formatLevelOrdinal) */
export const formatLevel = formatLevelOrdinal

/**
 * Formats a rank name for display.
 *
 * @param rank - Rank name
 * @returns Formatted rank string
 */
export function formatRank(rank: string): string {
  return rank
}

