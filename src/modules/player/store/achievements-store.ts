/**
 * SOLO LEVELING - Achievements Store
 *
 * Zustand store wrapping the AchievementEngine.
 * Manages the achievement catalog, progress, unlock state, coin wallet,
 * and recent unlocks. Persists progress to localStorage.
 *
 * Responsibilities:
 * - Initialize the engine with the default catalog + XP event hooks
 * - Expose registration for future modules (`registerAchievements`)
 * - Expose progress tracking + event recording (`trackProgress`, `recordEvent`)
 * - On unlock: award coins, show toast + notification, record recent unlock
 * - Provide computed state (`getState`)
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ID } from '@/types'
import type {
  Achievement,
  AchievementCategoryId,
  AchievementDefinition,
  AchievementEventType,
  AchievementProgress,
  AchievementState,
  AchievementUnlockEvent
} from '../types'
import { achievementEngine } from '../services/achievement-engine'
import { DEFAULT_ACHIEVEMENTS } from '../constants/achievements'
import { toast } from '@/components/toast'
import { useNotificationsStore } from '@/store/notifications-store'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface AchievementsStateData {
  /** All known achievements */
  achievements: Achievement[]
  /** Progress for each tracked achievement */
  progress: Record<ID, AchievementProgress>
  /** Number of unlocked achievements */
  unlockedCount: number
  /** Total number of achievements */
  totalCount: number
  /** Overall completion percentage (0–100) */
  completionPercent: number
  /** Coin wallet balance earned from achievements */
  coins: number
  /** Total coins earned across all time */
  totalCoinsEarned: number
  /** Total XP earned from achievements */
  totalXPEarned: number
  /** Most recent unlocks (newest first) */
  recentUnlocks: AchievementUnlockEvent[]
  /** Whether achievements are being loaded */
  isLoading: boolean
  /** Whether the store has been initialized */
  hydrated: boolean
}

interface AchievementsActions {
  /** Initialize the engine with defaults + XP hooks. Idempotent. */
  initialize: () => void
  /** Register additional achievements (future modules). */
  registerAchievements: (definitions: AchievementDefinition[]) => void
  /** Track progress toward an achievement. */
  trackProgress: (id: ID, eventType: AchievementEventType, amount?: number, key?: string) => void
  /** Record a domain event to advance matching achievements. */
  recordEvent: (eventType: AchievementEventType, value?: number, meta?: { key?: string; amount?: number }) => void
  /** Get the computed achievement state. */
  getState: () => AchievementState
  /** Refresh derived counters from the engine. */
  refresh: () => void
  /** Reset all achievement progress. */
  reset: () => void
  /** Set loading state. */
  setLoading: (isLoading: boolean) => void
  /** Mark the store as hydrated. */
  setHydrated: (hydrated: boolean) => void
}

export type AchievementsStore = AchievementsStateData & AchievementsActions

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState: AchievementsStateData = {
  achievements: [],
  progress: {},
  unlockedCount: 0,
  totalCount: 0,
  completionPercent: 0,
  coins: 0,
  totalCoinsEarned: 0,
  totalXPEarned: 0,
  recentUnlocks: [],
  isLoading: false,
  hydrated: false
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useAchievementsStore = create<AchievementsStore>()(
  persist(
    (set, get) => {
      /** Registers default achievements + subscribes to the engine + XP manager. */
      const setupEngine = () => {
        // Register the built-in catalog (idempotent)
        achievementEngine.registerAchievements(DEFAULT_ACHIEVEMENTS)

        // Wire the engine to the XP manager for automatic XP/level unlocks
        achievementEngine.subscribeToXPManager()

        // React to unlock events: award coins, notify, refresh
        achievementEngine.onUnlock((event) => {
          const { coins, totalCoinsEarned, totalXPEarned, recentUnlocks } = get()

          const updatedCoins = coins + event.coinReward
          const updatedTotalCoins = totalCoinsEarned + event.coinReward
          const updatedTotalXP = totalXPEarned + event.xpReward

          set({
            coins: updatedCoins,
            totalCoinsEarned: updatedTotalCoins,
            totalXPEarned: updatedTotalXP,
            recentUnlocks: [event, ...recentUnlocks].slice(0, 20)
          })

          // Toast notification
          toast.success(`Achievement Unlocked: ${event.achievement.title}`, {
            description: `+${event.xpReward} XP · +${event.coinReward} Coins`
          })

          // In-app notification
          useNotificationsStore.getState().addNotification({
            title: `Achievement Unlocked: ${event.achievement.title}`,
            message: `You earned +${event.xpReward} XP and +${event.coinReward} Coins.`,
            type: 'achievement',
            href: '/achievements'
          })

          get().refresh()
        })
      }

      return {
        ...initialState,

        initialize: () => {
          if (get().hydrated && get().achievements.length > 0) return
          setupEngine()
          set({ isLoading: false, hydrated: true })
          get().refresh()
        },

        registerAchievements: (definitions) => {
          achievementEngine.registerAchievements(definitions)
          get().refresh()
        },

        trackProgress: (id, eventType, amount, key) => {
          achievementEngine.trackProgress(id, eventType, amount ?? 1, key)
          get().refresh()
        },

        recordEvent: (eventType, value, meta) => {
          achievementEngine.recordEvent(eventType, value ?? 1, meta)
          get().refresh()
        },

        getState: () => {
          const { achievements, progress, unlockedCount, totalCount, completionPercent, coins, totalCoinsEarned, totalXPEarned } = get()
          return {
            achievements,
            progress,
            unlockedCount,
            totalCount,
            completionPercent,
            coins,
            totalCoinsEarned,
            totalXPEarned
          }
        },

        refresh: () => {
          const achievements = achievementEngine.getAllAchievements()
          const progressList = achievementEngine.getAllProgress()
          const progress: Record<ID, AchievementProgress> = {}
          let unlockedCount = 0
          let totalXPEarned = 0
          let totalCoinsEarned = 0

          for (const entry of progressList) {
            progress[entry.achievement.id] = entry
            if (entry.unlocked) {
              unlockedCount++
              totalXPEarned += entry.achievement.xpReward
              totalCoinsEarned += entry.achievement.coinReward
            }
          }

          const totalCount = achievements.length
          const completionPercent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0

          set({
            achievements,
            progress,
            unlockedCount,
            totalCount,
            completionPercent,
            totalXPEarned,
            totalCoinsEarned
          })
        },

        reset: () => {
          achievementEngine.reset()
          set({
            ...initialState,
            achievements: achievementEngine.getAllAchievements(),
            progress: Object.fromEntries(
              achievementEngine.getAllProgress().map((p) => [p.achievement.id, p])
            ),
            hydrated: true
          })
        },

        setLoading: (isLoading) => {
          set({ isLoading })
        },

        setHydrated: (hydrated) => {
          set({ hydrated })
        }
      }
    },
    {
      name: 'solo-leveling-achievements-store',
      partialize: (state) => ({
        coins: state.coins,
        totalCoinsEarned: state.totalCoinsEarned,
        totalXPEarned: state.totalXPEarned,
        recentUnlocks: state.recentUnlocks,
        achievements: state.achievements,
        progress: state.progress
      }),
      onRehydrateStorage: () => {
        return (state) => {
          if (!state) return
          const stored = state as unknown as Partial<AchievementsStateData>
          // Re-register defaults + restore progress into the engine
          achievementEngine.registerAchievements(DEFAULT_ACHIEVEMENTS)
          if (stored.progress) {
            achievementEngine.hydrate({ progress: Object.values(stored.progress) })
          }
        }
      }
    }
  )
)

