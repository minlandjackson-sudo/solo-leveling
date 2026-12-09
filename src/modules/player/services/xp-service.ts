/**
 * SOLO LEVELING - XP Service
 *
 * Public API wrapper around the XP Manager.
 * Other modules should import and use xpService to award XP.
 *
 * This service delegates to the centralized xpManager and provides
 * a stable interface for external consumers.
 *
 * @example
 * ```ts
 * import { xpService } from '@/modules/player/services'
 *
 * xpService.awardXP({ amount: 100, source: { id: 'quest', name: 'Quest', baseXP: 100 } })
 * ```
 */

import type { XPInput, XPResult, XPTransaction, XPPeriodSummary } from '../types'
import { xpManager } from './xp-manager'

export class XPService {
  /**
   * Awards XP to the player.
   * This is the primary method other modules should call.
   */
  awardXP(input: XPInput): XPResult {
    return xpManager.awardXP(input)
  }

  /**
   * Awards XP with streak and event bonuses.
   */
  awardXPWithBonuses(
    input: XPInput,
    options: { streakActive?: boolean; doubleXPEvent?: boolean } = {}
  ): XPResult {
    return xpManager.awardXP(input, {
      streakMultiplier: options.streakActive,
      doubleXPEvent: options.doubleXPEvent
    })
  }

  /**
   * Deducts XP (penalties, corrections).
   */
  deductXP(amount: number, reason?: string): XPResult {
    return xpManager.deductXP(amount, reason)
  }

  /**
   * Returns the current total XP.
   */
  getTotalXP(): number {
    return xpManager.getCurrentXP()
  }

  /**
   * Returns the player's current level.
   */
  getLevel(): number {
    return xpManager.calculateLevel(xpManager.getCurrentXP())
  }

  /**
   * Returns XP progress within the current level.
   */
  getLevelProgress() {
    return xpManager.getLevelProgress()
  }

  /**
   * Returns XP earned today.
   */
  getDailyXP(): number {
    return xpManager.getDailyXP()
  }

  /**
   * Returns XP earned this week.
   */
  getWeeklyXP(): number {
    return xpManager.getWeeklyXP()
  }

  /**
   * Returns XP earned this month.
   */
  getMonthlyXP(): number {
    return xpManager.getMonthlyXP()
  }

  /**
   * Returns all-time lifetime XP.
   */
  getLifetimeXP(): number {
    return xpManager.getLifetimeXP()
  }

  /**
   * Returns XP history.
   */
  getHistory(limit?: number): XPTransaction[] {
    return xpManager.getHistory(limit)
  }

  /**
   * Returns a period summary.
   */
  getPeriodSummary(period: 'day' | 'week' | 'month'): XPPeriodSummary {
    return xpManager.getPeriodSummary(period)
  }

  /**
   * Hydrates the XP system from persisted data.
   */
  hydrate(data: { totalXP: number; transactions: XPTransaction[] }): void {
    xpManager.hydrate(data)
  }

  /**
   * Exports state for persistence.
   */
  exportState(): { totalXP: number; transactions: XPTransaction[] } {
    return xpManager.exportState()
  }

  /**
   * Registers an event hook for XP changes.
   * Future modules can use this to react to XP gains.
   */
  onXPChange(callback: (transaction: XPTransaction, totalXP: number) => void): () => void {
    return xpManager.onXPChange((event) => {
      callback(event.transaction, event.newTotalXP)
    })
  }

  /**
   * Registers a custom event hook.
   */
  onEvent(eventType: string, handler: (transaction: XPTransaction, result: XPResult) => void): () => void {
    return xpManager.onEvent(eventType, handler)
  }
}

/** Singleton instance */
export const xpService = new XPService()
