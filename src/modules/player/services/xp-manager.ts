/**
 * Ascendant - XP Manager
 *
 * Centralized XP management system. Other modules award XP through
 * this manager without needing to know about stores or persistence.
 *
 * Features:
 * - Award/deduct XP with automatic history tracking
 * - Daily, weekly, monthly, lifetime rollups
 * - Event system for reactive updates (onXPChange, onLevelUp)
 * - Level-up detection with event emission
 * - XP required calculations
 * - Future event support via event hooks (onEvent / triggerEvent)
 *
 * @example
 * ```ts
 * import { xpManager } from '@/modules/player'
 *
 * // Award XP from any module
 * const result = xpManager.awardXP({
 *   amount: 100,
 *   source: { id: 'quest', name: 'Quest', baseXP: 100 }
 * })
 *
 * // Listen for level-ups
 * xpManager.onLevelUp(({ previousLevel, newLevel }) => {
 *   console.log(`Level ${previousLevel} → ${newLevel}!`)
 * })
 * ```
 */

import { xpRequiredForLevel, calculateLevelFromXP } from '../utils'
import { MAX_LEVEL } from '../constants'
import type {
  XPTransaction,
  XPInput,
  XPResult,
  XPHistoryEntry,
  XPPeriodSummary,
  XPChangeEvent,
  LevelUpEvent
} from '../types'
import { isValidXPAmount } from '../utils'
import { BASE_XP_MULTIPLIER, STREAK_XP_MULTIPLIER, DOUBLE_XP_MULTIPLIER } from '../constants'
import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Date Utilities
// -----------------------------------------------------------------------------

function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function startOfWeek(date: Date): Date {
  const d = startOfDay(date)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  return d
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function isSameWeek(a: Date, b: Date): boolean {
  return startOfWeek(a).getTime() === startOfWeek(b).getTime()
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

function formatDate(date: Date): ISODateString {
  return date.toISOString()
}

// -----------------------------------------------------------------------------
// XP Manager
// -----------------------------------------------------------------------------

export class XPManager {
  private totalXP: number = 0
  private transactions: XPTransaction[] = []
  private listeners = new Set<(event: XPChangeEvent) => void>()
  private levelUpCallbacks = new Set<(event: LevelUpEvent) => void>()
  private eventHooks: Map<string, Set<(transaction: XPTransaction, result: XPResult) => void>> = new Map()

  // ---------------------------------------------------------------------------
  // Public API - Awarding XP
  // ---------------------------------------------------------------------------

  /**
   * Awards XP to the player from a given source.
   * This is the primary method other modules should call.
   *
   * Automatically detects level-ups and emits the appropriate events.
   *
   * @param input - XP award input
   * @param options - Additional options (streak/double-XP multipliers, custom flags)
   * @returns XP result with transaction and totals
   */
  awardXP(
    input: XPInput,
    options: { streakMultiplier?: boolean; doubleXPEvent?: boolean } = {}
  ): XPResult {
    if (!isValidXPAmount(input.amount)) {
      throw new Error(`Invalid XP amount: ${input.amount}`)
    }

    let multiplier = input.multiplier ?? BASE_XP_MULTIPLIER
    if (options.doubleXPEvent) {
      multiplier *= DOUBLE_XP_MULTIPLIER
    } else if (options.streakMultiplier) {
      multiplier *= STREAK_XP_MULTIPLIER
    }

    const awardedXP = Math.round(input.amount * multiplier)
    const previousTotal = this.totalXP
    this.totalXP = Math.max(0, this.totalXP + awardedXP)

    const now = new Date()
    const transaction: XPTransaction = {
      id: `xp-${now.getTime()}-${Math.random().toString(36).slice(2, 10)}`,
      amount: awardedXP,
      source: input.source,
      reason: input.reason,
      multiplier,
      createdAt: now.toISOString() as ISODateString
    }

    this.transactions.push(transaction)
    this.trimTransactions()

    const previousLevel = calculateLevelFromXP(previousTotal)
    const newLevel = calculateLevelFromXP(this.totalXP)

    const result: XPResult = {
      transaction,
      awardedXP,
      totalXP: this.totalXP
    }

    this.emitXPChange(previousTotal, result, previousLevel, newLevel)
    this.runEventHooks(transaction, result)

    if (newLevel > previousLevel) {
      this.emitLevelUp({
        previousLevel,
        newLevel,
        levelsGained: newLevel - previousLevel,
        reachedMaxLevel: newLevel >= MAX_LEVEL,
        transaction: { id: transaction.id, amount: transaction.amount, source: transaction.source },
        at: transaction.createdAt
      })
      this.runEventHooks(transaction, result, 'level-up')
    }

    return result
  }

  /**
   * Applies a transaction that was already saved elsewhere (the database
   * records quest, habit, focus and journal XP itself). Emits the same
   * change and level-up events as awardXP, but never re-applies multipliers.
   */
  ingest(transaction: XPTransaction): XPResult {
    if (this.transactions.some((t) => t.id === transaction.id)) {
      return { transaction, awardedXP: 0, totalXP: this.totalXP }
    }
    const previousTotal = this.totalXP
    this.totalXP = Math.max(0, this.totalXP + transaction.amount)
    this.transactions.push(transaction)
    this.trimTransactions()

    const previousLevel = calculateLevelFromXP(previousTotal)
    const newLevel = calculateLevelFromXP(this.totalXP)
    const result: XPResult = { transaction, awardedXP: transaction.amount, totalXP: this.totalXP }

    this.emitXPChange(previousTotal, result, previousLevel, newLevel)
    this.runEventHooks(transaction, result)
    if (newLevel > previousLevel) {
      this.emitLevelUp({
        previousLevel,
        newLevel,
        levelsGained: newLevel - previousLevel,
        reachedMaxLevel: newLevel >= MAX_LEVEL,
        transaction: { id: transaction.id, amount: transaction.amount, source: transaction.source },
        at: transaction.createdAt
      })
      this.runEventHooks(transaction, result, 'level-up')
    }
    return result
  }

  /**
   * Deducts XP from the player (penalties, corrections).
   */
  deductXP(amount: number, reason = 'XP deduction'): XPResult {
    return this.awardXP({
      amount: -Math.abs(amount),
      source: { id: 'adjustment', name: 'Adjustment', baseXP: 0 },
      reason
    })
  }

  // ---------------------------------------------------------------------------
  // Public API - Queries
  // ---------------------------------------------------------------------------

  /** Current total XP */
  getCurrentXP(): number {
    return this.totalXP
  }

  /** Current level computed from total XP */
  getCurrentLevel(): number {
    return calculateLevelFromXP(this.totalXP)
  }

  /** Lifetime XP (all-time total) */
  getLifetimeXP(): number {
    return this.transactions
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0)
  }

  /** XP earned today */
  getDailyXP(): number {
    const today = startOfDay(new Date())
    return this.transactions
      .filter((t) => new Date(t.createdAt) >= today && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0)
  }

  /** XP earned this week */
  getWeeklyXP(): number {
    const weekStart = startOfWeek(new Date())
    return this.transactions
      .filter((t) => new Date(t.createdAt) >= weekStart && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0)
  }

  /** XP earned this month */
  getMonthlyXP(): number {
    const monthStart = startOfMonth(new Date())
    return this.transactions
      .filter((t) => new Date(t.createdAt) >= monthStart && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0)
  }

  /** XP required to reach the given level */
  getXPRequired(level: number): number {
    if (level <= 1) return 0
    return xpRequiredForLevel(level)
  }

  /** XP progress within current level */
  getLevelProgress(totalXP?: number): { current: number; required: number; percentage: number } {
    const current = totalXP ?? this.totalXP
    const level = calculateLevelFromXP(current)
    const currentLevelXP = this.getXPRequired(level)
    const nextLevelXP = this.getXPRequired(level + 1)
    const progress = current - currentLevelXP
    const required = nextLevelXP - currentLevelXP
    return {
      current: Math.max(0, progress),
      required,
      percentage: required > 0 ? Math.min(100, (progress / required) * 100) : 100
    }
  }

  /** Calculate level from total XP */
  calculateLevel(totalXP: number): number {
    return calculateLevelFromXP(totalXP)
  }

  // ---------------------------------------------------------------------------
  // History
  // ---------------------------------------------------------------------------

  /** Get transactions, newest first */
  getHistory(limit?: number): XPTransaction[] {
    const newestFirst = [...this.transactions].reverse()
    return limit ? newestFirst.slice(0, limit) : newestFirst
  }

  /** Get history entries with period context */
  getHistoryWithPeriods(limit?: number): XPHistoryEntry[] {
    const now = new Date()
    return this.getHistory(limit).map((t) => {
      const date = new Date(t.createdAt)
      let period: XPHistoryEntry['period'] = 'all'
      let periodStart: ISODateString
      let periodEnd: ISODateString

      if (isSameDay(date, now)) {
        period = 'day'
        periodStart = formatDate(startOfDay(date))
        periodEnd = formatDate(new Date(startOfDay(date).getTime() + 24 * 60 * 60 * 1000))
      } else if (isSameWeek(date, now)) {
        period = 'week'
        periodStart = formatDate(startOfWeek(date))
        periodEnd = formatDate(new Date(startOfWeek(date).getTime() + 7 * 24 * 60 * 60 * 1000))
      } else if (isSameMonth(date, now)) {
        period = 'month'
        periodStart = formatDate(startOfMonth(date))
        periodEnd = formatDate(new Date(date.getFullYear(), date.getMonth() + 1, 1))
      } else {
        period = 'all'
        periodStart = formatDate(new Date(0))
        periodEnd = formatDate(now)
      }

      return { transaction: t, period, periodStart, periodEnd }
    })
  }

  /** Get XP summary for a period */
  getPeriodSummary(period: 'day' | 'week' | 'month'): XPPeriodSummary {
    const now = new Date()
    let label: string
    let periodStart: Date
    let periodEnd: Date

    switch (period) {
      case 'day':
        label = 'Today'
        periodStart = startOfDay(now)
        periodEnd = new Date(periodStart.getTime() + 24 * 60 * 60 * 1000)
        break
      case 'week':
        label = 'This Week'
        periodStart = startOfWeek(now)
        periodEnd = new Date(periodStart.getTime() + 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        label = 'This Month'
        periodStart = startOfMonth(now)
        periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1)
        break
    }

    const periodTransactions = this.transactions.filter((t) => {
      const date = new Date(t.createdAt)
      return date >= periodStart && date < periodEnd && t.amount > 0
    })

    const totalXP = periodTransactions.reduce((sum, t) => sum + t.amount, 0)
    const bySource: Record<ID, number> = {}
    for (const t of periodTransactions) {
      bySource[t.source.id] = (bySource[t.source.id] || 0) + t.amount
    }

    return {
      id: `summary-${period}-${formatDate(periodStart)}`,
      label,
      periodStart: formatDate(periodStart),
      periodEnd: formatDate(periodEnd),
      totalXP,
      transactionCount: periodTransactions.length,
      bySource
    }
  }

  // ---------------------------------------------------------------------------
  // Hydration / Persistence
  // ---------------------------------------------------------------------------

  /** Whether the manager has been hydrated with persisted state */
  isHydrated(): boolean {
    return this.totalXP !== 0 || this.transactions.length > 0
  }

  /** Hydrate from persisted data */
  hydrate(data: { totalXP: number; transactions: XPTransaction[] }): void {
    this.totalXP = data.totalXP
    this.transactions = data.transactions ?? []
    this.trimTransactions()
    const level = calculateLevelFromXP(this.totalXP)
    this.emitXPChange(0, { transaction: this.transactions[0] ?? this.emptyTransaction(), awardedXP: 0, totalXP: this.totalXP }, 1, level)
  }

  /** Export state for persistence */
  exportState(): { totalXP: number; transactions: XPTransaction[] } {
    return {
      totalXP: this.totalXP,
      // Oldest first, the order hydrate() expects
      transactions: [...this.transactions]
    }
  }

  /** Reset all XP data */
  reset(): void {
    const previousTotal = this.totalXP
    const previousLevel = calculateLevelFromXP(previousTotal)
    this.totalXP = 0
    this.transactions = []
    this.emitXPChange(previousTotal, {
      transaction: { id: 'reset', amount: 0, source: { id: 'system', name: 'System', baseXP: 0 }, multiplier: 1, createdAt: new Date().toISOString() as ISODateString },
      awardedXP: 0,
      totalXP: 0
    }, previousLevel, 1)
  }

  // ---------------------------------------------------------------------------
  // Event System (Future Module Support)
  // ---------------------------------------------------------------------------

  /**
   * Register a callback for XP changes.
   * Returns an unsubscribe function.
   *
   * Other modules can use this to react to any XP award/deduct.
   */
  onXPChange(callback: (event: XPChangeEvent) => void): () => void {
    this.listeners.add(callback)
    return () => { this.listeners.delete(callback) }
  }

  /**
   * Register a callback for level-up events.
   * Returns an unsubscribe function.
   *
   * Fires when the player's level increases after an XP award.
   */
  onLevelUp(callback: (event: LevelUpEvent) => void): () => void {
    this.levelUpCallbacks.add(callback)
    return () => { this.levelUpCallbacks.delete(callback) }
  }

  /**
   * Register an event hook for specific event types.
   * Future modules can hook into XP events here.
   *
   * Multiple handlers can be registered per event type.
   *
   * @param eventType - Event type identifier (e.g. 'level-up', 'achievement-progress')
   * @param handler - Handler function
   * @returns Unsubscribe function
   */
  onEvent(
    eventType: string,
    handler: (transaction: XPTransaction, result: XPResult) => void
  ): () => void {
    let handlers = this.eventHooks.get(eventType)
    if (!handlers) {
      handlers = new Set()
      this.eventHooks.set(eventType, handlers)
    }
    handlers.add(handler)
    return () => {
      handlers!.delete(handler)
      if (handlers!.size === 0) {
        this.eventHooks.delete(eventType)
      }
    }
  }

  /**
   * Triggers a custom event synchronously for all registered handlers
   * of the given event type.
   *
   * Future modules can use this to broadcast domain-specific events
   * (e.g. 'daily-reset', 'streak-broken') that other modules react to.
   *
   * @param eventType - Event type identifier
   * @param transaction - The transaction context
   * @param result - The XP result context
   */
  triggerEvent(eventType: string, transaction: XPTransaction, result: XPResult): void {
    this.runEventHooks(transaction, result, eventType)
  }

  /** Trigger all registered XP change listeners */
  private emitXPChange(
    previousTotal: number,
    result: XPResult,
    previousLevel: number,
    newLevel: number
  ): void {
    const event: XPChangeEvent = {
      transaction: result.transaction,
      newTotalXP: result.totalXP,
      previousTotalXP: previousTotal,
      newLevel,
      previousLevel,
      levelUp: newLevel > previousLevel,
      at: result.transaction.createdAt
    }
    this.listeners.forEach((listener) => {
      try { listener(event) } catch (e) { console.error('[XPManager] listener error:', e) }
    })
  }

  /** Trigger all registered level-up callbacks */
  private emitLevelUp(event: LevelUpEvent): void {
    this.levelUpCallbacks.forEach((callback) => {
      try { callback(event) } catch (e) { console.error('[XPManager] level-up callback error:', e) }
    })
  }

  /** Run event hooks for a given event type (or all if no type specified) */
  private runEventHooks(transaction: XPTransaction, result: XPResult, eventType?: string): void {
    const run = (handlers: Set<(transaction: XPTransaction, result: XPResult) => void> | undefined) => {
      if (!handlers) return
      handlers.forEach((handler) => {
        try { handler(transaction, result) } catch (e) { console.error('[XPManager] hook error:', e) }
      })
    }

    if (eventType) {
      run(this.eventHooks.get(eventType))
    } else {
      this.eventHooks.forEach((handlers) => run(handlers))
    }
  }

  // ---------------------------------------------------------------------------
  // Internal
  // ---------------------------------------------------------------------------

  /** Creates an empty transaction for hydration events */
  private emptyTransaction(): XPTransaction {
    return {
      id: 'hydrate',
      amount: 0,
      source: { id: 'system', name: 'System', baseXP: 0 },
      multiplier: 1,
      createdAt: new Date().toISOString() as ISODateString
    }
  }

  /** Trim old transactions to prevent memory issues */
  private trimTransactions(): void {
    const MAX_TRANSACTIONS = 10000
    if (this.transactions.length > MAX_TRANSACTIONS) {
      this.transactions = this.transactions.slice(-MAX_TRANSACTIONS)
    }
  }
}

/** Singleton XP Manager instance */
export const xpManager = new XPManager()
