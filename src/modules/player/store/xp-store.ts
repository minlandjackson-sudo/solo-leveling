/**
 * Ascendant - XP Store
 *
 * Zustand store wrapping the XP Manager.
 * Tracks current XP, period summaries, history, and level progress.
 * Persisted to localStorage.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { XPTransaction, XPHistoryEntry } from '../types'
import { xpManager } from '../services/xp-manager'
import { useLevelingStore } from './leveling-store'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface XPState {
  /** Current total XP */
  currentXP: number
  /** Lifetime XP (all-time positive gains) */
  lifetimeXP: number
  /** XP earned today */
  dailyXP: number
  /** XP earned this week */
  weeklyXP: number
  /** XP earned this month */
  monthlyXP: number
  /** XP history entries with period context */
  history: XPHistoryEntry[]
  /** Current level progress */
  levelProgress: { current: number; required: number; percentage: number }
  /** Level computed from current XP */
  currentLevel: number
  /** Whether the store has been hydrated */
  hydrated: boolean
}

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

interface XPActions {
  /** Award XP (public API for other modules) */
  awardXP: (input: {
    amount: number
    source: { id: string; name: string; baseXP: number }
    reason?: string
    multiplier?: number
    streakMultiplier?: boolean
    doubleXPEvent?: boolean
  }) => { transaction: XPTransaction; awardedXP: number; totalXP: number }
  /** Deduct XP */
  deductXP: (amount: number, reason?: string) => { transaction: XPTransaction; awardedXP: number; totalXP: number }
  /** Refresh computed values from manager */
  refresh: () => void
  /** Clear history */
  clearHistory: () => void
  /** Reset all XP */
  reset: () => void
}

export type XPStore = XPState & XPActions

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useXPStore = create<XPStore>()(
  persist(
    (set, get) => ({
      currentXP: 0,
      lifetimeXP: 0,
      dailyXP: 0,
      weeklyXP: 0,
      monthlyXP: 0,
      history: [],
      levelProgress: { current: 0, required: 0, percentage: 0 },
      currentLevel: 1,
      hydrated: false,

      awardXP: (input) => {
        const result = xpManager.awardXP(input)
        get().refresh()
        return result
      },

      deductXP: (amount, reason) => {
        const result = xpManager.deductXP(amount, reason)
        get().refresh()
        return result
      },

      refresh: () => {
        const currentXP = xpManager.getCurrentXP()
        const levelProgress = xpManager.getLevelProgress(currentXP)
        const history = xpManager.getHistoryWithPeriods().slice(0, 100)

        // Sync the leveling store so level/rank/class stay in lockstep
        useLevelingStore.getState().setTotalXP(currentXP)

        set({
          currentXP,
          lifetimeXP: xpManager.getLifetimeXP(),
          dailyXP: xpManager.getDailyXP(),
          weeklyXP: xpManager.getWeeklyXP(),
          monthlyXP: xpManager.getMonthlyXP(),
          history,
          levelProgress,
          currentLevel: xpManager.calculateLevel(currentXP),
          hydrated: true
        })
      },

      clearHistory: () => {
        xpManager.reset()
        set({
          currentXP: 0,
          lifetimeXP: 0,
          dailyXP: 0,
          weeklyXP: 0,
          monthlyXP: 0,
          history: [],
          levelProgress: { current: 0, required: 0, percentage: 0 },
          currentLevel: 1
        })
      },

      reset: () => {
        xpManager.reset()
        useLevelingStore.getState().setTotalXP(0)
        set({
          currentXP: 0,
          lifetimeXP: 0,
          dailyXP: 0,
          weeklyXP: 0,
          monthlyXP: 0,
          history: [],
          levelProgress: { current: 0, required: 0, percentage: 0 },
          currentLevel: 1
        })
      }
    }),
    {
      name: 'ascendant-xp',
      // XP history lives in SQLite (see services/xp-sync.ts); only a cached
      // total is kept here so the first frame shows the right level.
      // Older versions stored `transactions` too; they are read once and imported.
      partialize: (state) => ({
        currentXP: state.currentXP,
        hydrated: state.hydrated
      }),
      onRehydrateStorage: () => {
        return (state) => {
          if (state && typeof state === 'object' && 'currentXP' in state) {
            const storedState = state as unknown as { currentXP: number; transactions: XPTransaction[]; hydrated: boolean }
            const transactions = storedState.transactions ?? []
            xpManager.hydrate({ totalXP: storedState.currentXP, transactions })
            useLevelingStore.getState().setTotalXP(storedState.currentXP)
          }
        }
      }
    }
  )
)
