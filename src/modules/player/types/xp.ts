/**
 * SOLO LEVELING - Player XP Types
 *
 * XP transaction, source, and multiplier types
 * for the XP economy system.
 */

import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// XP Source
// -----------------------------------------------------------------------------

/** Source of an XP gain */
export interface XPSource {
  /** Unique source identifier (e.g. 'quest') */
  id: ID
  /** Display name of the source */
  name: string
  /** Base XP granted by this source */
  baseXP: number
}

// -----------------------------------------------------------------------------
// XP Transaction
// -----------------------------------------------------------------------------

/** A single XP award or adjustment */
export interface XPTransaction {
  /** Unique transaction identifier */
  id: ID
  /** Amount of XP awarded (negative for adjustments) */
  amount: number
  /** Source of the XP gain */
  source: XPSource
  /** Optional reason / context message */
  reason?: string
  /** Multiplier applied to the base amount */
  multiplier: number
  /** When the transaction occurred */
  createdAt: ISODateString
}

// -----------------------------------------------------------------------------
// XP Input / Result
// -----------------------------------------------------------------------------

/** Input for awarding XP */
export interface XPInput {
  /** Amount of XP to award (before multiplier) */
  amount: number
  /** Source of the XP gain */
  source: XPSource
  /** Optional reason / context message */
  reason?: string
  /** Optional override multiplier (defaults to base) */
  multiplier?: number
}

/** Result of an XP award operation */
export interface XPResult {
  /** The created transaction */
  transaction: XPTransaction
  /** Final XP amount after multiplier was applied */
  awardedXP: number
  /** Total XP after the award */
  totalXP: number
}

// -----------------------------------------------------------------------------
// XP History & Analytics
// -----------------------------------------------------------------------------

/** XP history entry with period context */
export interface XPHistoryEntry {
  /** The underlying transaction */
  transaction: XPTransaction
  /** Which period this entry belongs to */
  period: 'day' | 'week' | 'month' | 'all'
  /** Start of the period */
  periodStart: ISODateString
  /** End of the period */
  periodEnd: ISODateString
}

/** XP summary for a time period */
export interface XPPeriodSummary {
  /** Unique identifier */
  id: string
  /** Period label (e.g. 'Today', 'This Week') */
  label: string
  /** Start of the period */
  periodStart: ISODateString
  /** End of the period */
  periodEnd: ISODateString
  /** Total XP earned in this period */
  totalXP: number
  /** Number of transactions in this period */
  transactionCount: number
  /** Breakdown by source */
  bySource: Record<ID, number>
}

// -----------------------------------------------------------------------------
// XP Manager Events
// -----------------------------------------------------------------------------

/** Event payload for XP changes */
export interface XPChangeEvent {
  /** The transaction that caused the change */
  transaction: XPTransaction
  /** New total XP */
  newTotalXP: number
  /** Previous total XP */
  previousTotalXP: number
  /** Level after the change */
  newLevel: number
  /** Level before the change */
  previousLevel: number
  /** Whether this change resulted in a level-up */
  levelUp: boolean
  /** Timestamp */
  at: ISODateString
}

/** Persisted XP state */
export interface XPStateData {
  /** Total accumulated XP */
  totalXP: number
  /** All XP transactions (history) */
  transactions: XPTransaction[]
}

