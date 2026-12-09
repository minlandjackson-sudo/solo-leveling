/**
 * SOLO LEVELING - Leveling Store
 *
 * Zustand store managing the player's level, rank, class, prestige,
 * history, milestones, and rewards progression state.
 *
 * Depends on the LevelingService for pure calculations.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  LevelInfo,
  RankInfo,
  LevelUpEvent,
  PrestigeState,
  LevelHistoryEntry,
  Milestone,
  MilestoneCheckResult,
  LevelReward
} from '../types'
import { levelingService } from '../services'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface LevelingState {
  /** Current player level */
  level: number
  /** Total XP accumulated */
  totalXP: number
  /** Computed level info (derived) */
  levelInfo: LevelInfo
  /** Computed rank info (derived) */
  rankInfo: RankInfo
  /** Prestige state */
  prestige: PrestigeState
  /** Level history entries */
  levelHistory: LevelHistoryEntry[]
  /** Milestones */
  milestones: Milestone[]
  /** Rewards */
  rewards: LevelReward[]
  /** Whether the store has been initialized */
  hydrated: boolean
}

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

interface LevelingActions {
  /** Set the player's level directly */
  setLevel: (level: number) => void
  /** Set total XP and recompute derived info */
  setTotalXP: (totalXP: number) => void
  /** Apply a level-up event */
  applyLevelUp: (event: LevelUpEvent) => void
  /** Recompute all derived info from the current state */
  recompute: () => void
  /** Mark the store as hydrated */
  setHydrated: (hydrated: boolean) => void
  /** Prestige the player */
  doPrestige: () => PrestigeState
  /** Check and unlock milestones */
  doCheckMilestones: () => MilestoneCheckResult[]
  /** Claim a reward */
  claimReward: (id: string) => LevelReward | null
  /** Reset all leveling state */
  reset: () => void
}

export type LevelingStore = LevelingState & LevelingActions

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function computeLevelInfo(level: number, totalXP: number, prestigeLevel: number): LevelInfo {
  return levelingService.computeLevelInfo(totalXP, { level, prestigeLevel })
}

function computeRankInfo(level: number): RankInfo {
  return levelingService.getRankInfo(level)
}

function computePrestigeState(level: number, prestigeLevel: number): PrestigeState {
  return levelingService.computePrestigeState(level, prestigeLevel, 0)
}

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState: LevelingState = {
  level: 1,
  totalXP: 0,
  levelInfo: computeLevelInfo(1, 0, 0),
  rankInfo: computeRankInfo(1),
  prestige: computePrestigeState(1, 0),
  levelHistory: [],
  milestones: levelingService.getMilestones(),
  rewards: levelingService.getRewards(),
  hydrated: false
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useLevelingStore = create<LevelingStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setLevel: (level) => {
        const { totalXP, prestige } = get()
        set({
          level,
          levelInfo: computeLevelInfo(level, totalXP, prestige.level),
          rankInfo: computeRankInfo(level)
        })
      },

      setTotalXP: (totalXP) => {
        const { prestige } = get()
        const level = levelingService.computeLevelInfo(totalXP, { prestigeLevel: prestige.level }).level
        set({
          totalXP,
          level,
          levelInfo: computeLevelInfo(level, totalXP, prestige.level),
          rankInfo: computeRankInfo(level)
        })
      },

      applyLevelUp: (event) => {
        const { totalXP, prestige } = get()
        const newLevel = event.newLevel
        set({
          level: newLevel,
          levelInfo: computeLevelInfo(newLevel, totalXP, prestige.level),
          rankInfo: computeRankInfo(newLevel)
        })
      },

      recompute: () => {
        const { level, totalXP, prestige } = get()
        set({
          levelInfo: computeLevelInfo(level, totalXP, prestige.level),
          rankInfo: computeRankInfo(level)
        })
      },

      setHydrated: (hydrated) => {
        set({ hydrated })
      },

      doPrestige: () => {
        const { level, prestige } = get()
        if (!levelingService.canPrestige(level, prestige.level)) {
          return get().prestige
        }

        const event = levelingService.prestige(level, prestige.level)
        const newPrestigeLevel = event.newPrestigeLevel
        const newPrestige = computePrestigeState(1, newPrestigeLevel)

        set({
          level: 1,
          totalXP: event.xpReset ? 0 : get().totalXP,
          prestige: newPrestige,
          levelInfo: computeLevelInfo(1, get().totalXP, newPrestigeLevel),
          rankInfo: computeRankInfo(1)
        })

        return newPrestige
      },

      doCheckMilestones: () => {
        const { level, prestige } = get()
        const results = levelingService.checkMilestones(level, prestige.level)
        if (results.length > 0) {
          set({ milestones: levelingService.getMilestones() })
        }
        return results
      },

      claimReward: (id) => {
        const result = levelingService.claimReward(id)
        if (result.success) {
          set({ rewards: levelingService.getRewards() })
          return result.reward
        }
        return null
      },

      reset: () => {
        levelingService.reset()
        set({
          ...initialState,
          prestige: computePrestigeState(1, 0),
          levelInfo: computeLevelInfo(1, 0, 0),
          rankInfo: computeRankInfo(1),
          milestones: levelingService.getMilestones(),
          rewards: levelingService.getRewards()
        })
      }
    }),
    {
      name: 'solo-leveling-leveling-store',
      partialize: (state) => ({
        level: state.level,
        totalXP: state.totalXP,
        prestige: state.prestige,
        levelHistory: state.levelHistory,
        milestones: state.milestones,
        rewards: state.rewards
      })
    }
  )
)
