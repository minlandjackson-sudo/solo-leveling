/**
 * SOLO LEVELING - useAchievements Hook
 *
 * Composable hook exposing the achievement system to React components:
 * catalog, progress, unlock state, coin wallet, and tracking actions.
 *
 * @example
 * ```tsx
 * const { achievements, progress, unlockedCount, coins, recordEvent, initialize } = useAchievements()
 * useEffect(() => { initialize() }, [initialize])
 * ```
 */

import { useCallback, useMemo } from 'react'
import { useAchievementsStore } from '../store'
import { ACHIEVEMENT_CATEGORIES } from '../constants'
import type {
  Achievement,
  AchievementCategoryId,
  AchievementDefinition,
  AchievementEventType,
  AchievementProgress,
  AchievementState,
  AchievementUnlockEvent
} from '../types'
import type { ID } from '@/types'

export function useAchievements() {
  const achievements = useAchievementsStore((s) => s.achievements)
  const progress = useAchievementsStore((s) => s.progress)
  const unlockedCount = useAchievementsStore((s) => s.unlockedCount)
  const totalCount = useAchievementsStore((s) => s.totalCount)
  const completionPercent = useAchievementsStore((s) => s.completionPercent)
  const coins = useAchievementsStore((s) => s.coins)
  const totalCoinsEarned = useAchievementsStore((s) => s.totalCoinsEarned)
  const totalXPEarned = useAchievementsStore((s) => s.totalXPEarned)
  const recentUnlocks = useAchievementsStore((s) => s.recentUnlocks)
  const isLoading = useAchievementsStore((s) => s.isLoading)
  const hydrated = useAchievementsStore((s) => s.hydrated)

  const initialize = useCallback(() => {
    useAchievementsStore.getState().initialize()
  }, [])

  const registerAchievements = useCallback((definitions: AchievementDefinition[]) => {
    useAchievementsStore.getState().registerAchievements(definitions)
  }, [])

  const trackProgress = useCallback(
    (id: ID, eventType: AchievementEventType, amount?: number, key?: string) => {
      useAchievementsStore.getState().trackProgress(id, eventType, amount, key)
    },
    []
  )

  const recordEvent = useCallback(
    (eventType: AchievementEventType, value?: number, meta?: { key?: string; amount?: number }) => {
      useAchievementsStore.getState().recordEvent(eventType, value, meta)
    },
    []
  )

  const getState = useCallback((): AchievementState => {
    return useAchievementsStore.getState().getState()
  }, [])

  // Per-category summary (for category headers / filters)
  const categories = useMemo(() => {
    return ACHIEVEMENT_CATEGORIES.map((category) => {
      const categoryAchievements = achievements.filter(
        (a) => a.category === category.id && (!a.isHidden || progress[a.id]?.unlocked)
      )
      const unlocked = categoryAchievements.filter(
        (a) => progress[a.id]?.unlocked
      ).length
      return {
        category,
        total: categoryAchievements.length,
        unlocked
      }
    })
  }, [achievements, progress])

  // Filtered view: visible achievements (hidden ones only show when unlocked)
  const visibleAchievements = useMemo(() => {
    return achievements.filter((a) => !a.isHidden || progress[a.id]?.unlocked)
  }, [achievements, progress])

  return {
    achievements,
    visibleAchievements,
    progress,
    categories,
    unlockedCount,
    totalCount,
    completionPercent,
    coins,
    totalCoinsEarned,
    totalXPEarned,
    recentUnlocks,
    isLoading,
    hydrated,
    initialize,
    registerAchievements,
    trackProgress,
    recordEvent,
    getState
  }
}

/**
 * Selector hook for just the unlocked achievements.
 */
export function useUnlockedAchievements(): Achievement[] {
  const achievements = useAchievementsStore((s) => s.achievements)
  const progress = useAchievementsStore((s) => s.progress)
  return useMemo(
    () => achievements.filter((a) => progress[a.id]?.unlocked),
    [achievements, progress]
  )
}

/**
 * Selector hook for progress on a single achievement.
 */
export function useAchievementProgress(id: ID): AchievementProgress | undefined {
  return useAchievementsStore((s) => s.progress[id])
}

/**
 * Selector hook for achievements in a specific category.
 */
export function useAchievementsByCategory(category: AchievementCategoryId): Achievement[] {
  const achievements = useAchievementsStore((s) => s.achievements)
  const progress = useAchievementsStore((s) => s.progress)
  return useMemo(
    () =>
      achievements.filter(
        (a) => a.category === category && (!a.isHidden || progress[a.id]?.unlocked)
      ),
    [achievements, progress, category]
  )
}

