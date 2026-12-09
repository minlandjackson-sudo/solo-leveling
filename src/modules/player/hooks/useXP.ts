/**
 * SOLO LEVELING - useXP Hook
 *
 * Composable hook that exposes XP state and actions.
 * Other modules can use this to award XP reactively.
 *
 * @example
 * ```tsx
 * const { currentXP, levelProgress, awardXP, dailyXP, weeklyXP, monthlyXP } = useXP()
 * ```
 */

import { useCallback } from 'react'
import { useXPStore } from '../store'
import type { XPHistoryEntry } from '../types'

export function useXP() {
  const currentXP = useXPStore((s) => s.currentXP)
  const lifetimeXP = useXPStore((s) => s.lifetimeXP)
  const dailyXP = useXPStore((s) => s.dailyXP)
  const weeklyXP = useXPStore((s) => s.weeklyXP)
  const monthlyXP = useXPStore((s) => s.monthlyXP)
  const history = useXPStore((s) => s.history)
  const levelProgress = useXPStore((s) => s.levelProgress)
  const currentLevel = useXPStore((s) => s.currentLevel)
  const hydrated = useXPStore((s) => s.hydrated)

  const awardXP = useCallback(
    (input: {
      amount: number
      source: { id: string; name: string; baseXP: number }
      reason?: string
      multiplier?: number
      streakMultiplier?: boolean
      doubleXPEvent?: boolean
    }) => {
      return useXPStore.getState().awardXP(input)
    },
    []
  )

  const deductXP = useCallback(
    (amount: number, reason?: string) => {
      return useXPStore.getState().deductXP(amount, reason)
    },
    []
  )

  const refresh = useCallback(() => {
    useXPStore.getState().refresh()
  }, [])

  const clearHistory = useCallback(() => {
    useXPStore.getState().clearHistory()
  }, [])

  return {
    currentXP,
    lifetimeXP,
    dailyXP,
    weeklyXP,
    monthlyXP,
    history,
    levelProgress,
    currentLevel,
    hydrated,
    awardXP,
    deductXP,
    refresh,
    clearHistory
  }
}

/**
 * Selector hook for just the recent transactions.
 */
export function useRecentTransactions(limit = 20): XPHistoryEntry[] {
  return useXPStore((s) => s.history.slice(0, limit))
}
