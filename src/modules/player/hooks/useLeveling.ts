/**
 * SOLO LEVELING - useLeveling Hook
 *
 * Composable hook that exposes level, rank, class, prestige, history,
 * milestones, and rewards data from the leveling store.
 *
 * @example
 * ```tsx
 * const { level, rank, progress, prestige, milestones, rewards } = useLeveling()
 * ```
 */

import { useMemo } from 'react'
import { useLevelingStore } from '../store'
import { levelingService } from '../services'
import type { LevelInfo, RankInfo, PrestigeState, LevelHistoryEntry, Milestone, LevelReward } from '../types'

export function useLeveling() {
  const level = useLevelingStore((s) => s.level)
  const totalXP = useLevelingStore((s) => s.totalXP)
  const levelInfo = useLevelingStore((s) => s.levelInfo)
  const rankInfo = useLevelingStore((s) => s.rankInfo)
  const prestige = useLevelingStore((s) => s.prestige)
  const levelHistory = useLevelingStore((s) => s.levelHistory)
  const milestones = useLevelingStore((s) => s.milestones)
  const rewards = useLevelingStore((s) => s.rewards)

  const setLevel = useLevelingStore((s) => s.setLevel)
  const setTotalXP = useLevelingStore((s) => s.setTotalXP)
  const prestigeAction = useLevelingStore((s) => s.doPrestige)
  const checkMilestones = useLevelingStore((s) => s.doCheckMilestones)
  const claimReward = useLevelingStore((s) => s.claimReward)

  const playerClass = useMemo(
    () => levelingService.getClassForLevel(level),
    [level]
  )

  const nextClass = useMemo(
    () => levelingService.getNextClass(level),
    [level]
  )

  const nextRank = useMemo(
    () => levelingService.getNextRank(level),
    [level]
  )

  return {
    level,
    totalXP,
    levelInfo,
    rankInfo,
    playerClass,
    nextClass,
    nextRank,
    prestige,
    levelHistory,
    milestones,
    rewards,
    setLevel,
    setTotalXP,
    doPrestige: prestigeAction,
    checkMilestones,
    claimReward
  }
}

/**
 * Selector hook for just the level info (avoids full re-render).
 */
export function useLevelInfo(): LevelInfo {
  return useLevelingStore((s) => s.levelInfo)
}

/**
 * Selector hook for just the rank info (avoids full re-render).
 */
export function useRankInfo(): RankInfo {
  return useLevelingStore((s) => s.rankInfo)
}

/**
 * Selector hook for just the prestige state.
 */
export function usePrestige(): PrestigeState {
  return useLevelingStore((s) => s.prestige)
}

/**
 * Selector hook for just the level history.
 */
export function useLevelHistory(): LevelHistoryEntry[] {
  return useLevelingStore((s) => s.levelHistory)
}

/**
 * Selector hook for just the milestones.
 */
export function useMilestones(): Milestone[] {
  return useLevelingStore((s) => s.milestones)
}

/**
 * Selector hook for just the rewards.
 */
export function useLevelRewards(): LevelReward[] {
  return useLevelingStore((s) => s.rewards)
}
