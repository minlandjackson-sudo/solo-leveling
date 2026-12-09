/**
 * SOLO LEVELING - Leveling Service
 *
 * Handles level calculations, rank progression, prestige, milestones,
 * rewards, and level history. Uses configurable formulas from XP_CONFIG.
 *
 * Pure logic — no side effects. Operates on level, rank, prestige, and reward data.
 *
 * Singleton instance exported as `levelingService`.
 *
 * @example
 * ```ts
 * import { levelingService } from '@/modules/player/services'
 *
 * const info = levelingService.computeLevelInfo(1500, 1)
 * const rank = levelingService.getRankForLevel(25)
 * const canPrestige = levelingService.canPrestige(100, 0)
 * ```
 */

import { XP_CONFIG } from '@/config/app.config'
import type {
  LevelInfo,
  PlayerRankLike,
  RankInfo,
  LevelUpEvent,
  PrestigeState,
  PrestigeEvent,
  PrestigeConfig,
  LevelHistoryEntry,
  Milestone,
  MilestoneCheckResult,
  LevelReward,
  RewardClaimResult
} from '../types'
import { PLAYER_RANKS, CLASS_TIERS, MAX_LEVEL } from '../constants'
import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Default Configs
// -----------------------------------------------------------------------------

const DEFAULT_PRESTIGE_CONFIG: PrestigeConfig = XP_CONFIG.prestige

const DEFAULT_MILESTONES: Milestone[] = [
  { id: 'ms-5', name: 'Apprentice', description: 'Reach level 5', level: 5, prestigeLevel: 0, unlocked: false, unlockedAt: null },
  { id: 'ms-10', name: 'Novice Hunter', description: 'Reach level 10', level: 10, prestigeLevel: 0, unlocked: false, unlockedAt: null },
  { id: 'ms-25', name: 'Experienced', description: 'Reach level 25', level: 25, prestigeLevel: 0, unlocked: false, unlockedAt: null },
  { id: 'ms-50', name: 'Veteran', description: 'Reach level 50', level: 50, prestigeLevel: 0, unlocked: false, unlockedAt: null },
  { id: 'ms-75', name: 'Elite Hunter', description: 'Reach level 75', level: 75, prestigeLevel: 0, unlocked: false, unlockedAt: null },
  { id: 'ms-100', name: 'National Level', description: 'Reach level 100', level: 100, prestigeLevel: 0, unlocked: false, unlockedAt: null }
]

const DEFAULT_REWARDS: LevelReward[] = [
  { id: 'rw-5', name: '5 Level Reward', description: 'Reward for reaching level 5', type: 'xp', value: 500, claimed: false, claimedAt: null },
  { id: 'rw-10', name: '10 Level Reward', description: 'Reward for reaching level 10', type: 'xp', value: 1000, claimed: false, claimedAt: null },
  { id: 'rw-25', name: '25 Level Reward', description: 'Reward for reaching level 25', type: 'xp', value: 2500, claimed: false, claimedAt: null },
  { id: 'rw-50', name: '50 Level Reward', description: 'Reward for reaching level 50', type: 'xp', value: 5000, claimed: false, claimedAt: null },
  { id: 'rw-100', name: '100 Level Reward', description: 'Reward for reaching level 100', type: 'cosmetic', value: 'shadow-monarch-aura', claimed: false, claimedAt: null }
]

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

// -----------------------------------------------------------------------------
// Leveling Service
// -----------------------------------------------------------------------------

export class LevelingService {
  private prestigeConfig: PrestigeConfig = DEFAULT_PRESTIGE_CONFIG
  private milestones: Milestone[] = DEFAULT_MILESTONES.map(m => ({ ...m }))
  private rewards: LevelReward[] = DEFAULT_REWARDS.map(r => ({ ...r }))
  private levelHistory: LevelHistoryEntry[] = []
  private milestoneListeners = new Set<(result: MilestoneCheckResult) => void>()
  private rewardListeners = new Set<(result: RewardClaimResult) => void>()
  private prestigeListeners = new Set<(event: PrestigeEvent) => void>()

  // ---------------------------------------------------------------------------
  // Configurable XP Formula
  // ---------------------------------------------------------------------------

  /**
   * Calculates XP required for a level using the configured formula.
   * Supports exponential, linear, quadratic, and cubic curves.
   */
  xpRequiredForLevel(level: number): number {
    if (level <= 1) return 0
    const safeLevel = Math.min(Math.max(level, 1), MAX_LEVEL)
    const { baseXP, xpCurve } = XP_CONFIG
    const xpFormula = XP_CONFIG.xpFormula as 'exponential' | 'linear' | 'quadratic' | 'cubic'

    switch (xpFormula) {
      case 'linear':
        return Math.floor(baseXP * safeLevel)
      case 'quadratic':
        return Math.floor(baseXP * safeLevel * safeLevel / 10)
      case 'cubic':
        return Math.floor(baseXP * safeLevel * safeLevel * safeLevel / 100)
      case 'exponential':
      default:
        return Math.floor(baseXP * Math.pow(safeLevel - 1, xpCurve))
    }
  }

  /**
   * Calculates XP needed to advance from one level to the next.
   */
  xpForNextLevel(level: number): number {
    return this.xpRequiredForLevel(level + 1) - this.xpRequiredForLevel(level)
  }

  /**
   * Derives the player level from their total XP.
   */
  calculateLevel(totalXP: number): number {
    let level = 1
    while (level < MAX_LEVEL && totalXP >= this.xpRequiredForLevel(level + 1)) {
      level++
    }
    return level
  }

  // ---------------------------------------------------------------------------
  // Level Info
  // ---------------------------------------------------------------------------

  /**
   * Computes the full level info from total XP and optional prestige level.
   */
  computeLevelInfo(totalXP: number, options: { level?: number; prestigeLevel?: number } = {}): LevelInfo {
    const prestigeLevel = options.prestigeLevel ?? 0
    const level = options.level ?? this.calculateLevel(totalXP)
    const xpForCurrentLevel = this.xpRequiredForLevel(level)
    const xpToNext = this.xpForNextLevel(level)
    const currentLevelXP = totalXP - xpForCurrentLevel
    const progress = xpToNext === 0 ? 1 : clamp(currentLevelXP / xpToNext, 0, 1)
    const effectiveLevel = level + prestigeLevel * 10 // Effective level for display

    return {
      level,
      prestigeLevel,
      effectiveLevel,
      totalXP,
      currentLevelXP: Math.max(0, currentLevelXP),
      xpToNextLevel: Math.max(0, xpToNext),
      progress,
      isMaxLevel: level >= MAX_LEVEL
    }
  }

  // ---------------------------------------------------------------------------
  // Automatic Leveling
  // ---------------------------------------------------------------------------

  /**
   * Calculates how many levels the player would gain from the given XP award.
   * Does not modify any state.
   */
  calculateLevelsGained(currentTotalXP: number, xpAward: number): number {
    const newTotalXP = currentTotalXP + xpAward
    const currentLevel = this.calculateLevel(currentTotalXP)
    const newLevel = this.calculateLevel(newTotalXP)
    return Math.max(0, newLevel - currentLevel)
  }

  /**
   * Computes the level-up event payload.
   */
  buildLevelUpEvent(previousLevel: number, newLevel: number, xpGained: number, transactionId: ID): LevelUpEvent {
    const now = new Date().toISOString() as ISODateString
    return {
      previousLevel,
      newLevel,
      levelsGained: newLevel - previousLevel,
      reachedMaxLevel: newLevel >= MAX_LEVEL,
      transaction: { id: transactionId, amount: xpGained, source: { id: 'unknown', name: 'Unknown' } },
      at: now
    }
  }

  // ---------------------------------------------------------------------------
  // Rank & Class
  // ---------------------------------------------------------------------------

  getRankForLevel(level: number): PlayerRankLike {
    let rank: PlayerRankLike = PLAYER_RANKS[0]
    for (const r of PLAYER_RANKS) {
      if (level >= r.minLevel) {
        rank = r
      }
    }
    return rank
  }

  getNextRank(level: number): PlayerRankLike | null {
    const currentRank = this.getRankForLevel(level)
    const currentIndex = PLAYER_RANKS.findIndex((r) => r.id === currentRank.id)
    const nextIndex = currentIndex + 1
    if (nextIndex >= PLAYER_RANKS.length) return null
    return PLAYER_RANKS[nextIndex]
  }

  getRankInfo(level: number): RankInfo {
    const current = this.getRankForLevel(level)
    const next = this.getNextRank(level)

    let progress = 1
    if (next) {
      const range = next.minLevel - current.minLevel
      const currentProgress = level - current.minLevel
      progress = range > 0 ? Math.min(currentProgress / range, 1) : 1
    }

    return { current, next, progress }
  }

  getClassForLevel(level: number): (typeof CLASS_TIERS)[number] {
    let tier: (typeof CLASS_TIERS)[number] = CLASS_TIERS[0]
    for (const t of CLASS_TIERS) {
      if (level >= t.minLevel) {
        tier = t
      }
    }
    return tier
  }

  getNextClass(level: number): (typeof CLASS_TIERS)[number] | null {
    const current = this.getClassForLevel(level)
    const currentIndex = CLASS_TIERS.findIndex((t) => t.id === current.id)
    const nextIndex = currentIndex + 1
    if (nextIndex >= CLASS_TIERS.length) return null
    return CLASS_TIERS[nextIndex]
  }

  getLevelUpInfo(event: LevelUpEvent) {
    const previous = this.getRankForLevel(event.previousLevel)
    const current = this.getRankForLevel(event.newLevel)
    const previousClass = this.getClassForLevel(event.previousLevel)
    const newClass = this.getClassForLevel(event.newLevel)

    return {
      previousRank: previous,
      newRank: current,
      previousClass,
      newClass,
      rankChanged: previous?.id !== current?.id,
      classChanged: previousClass?.id !== newClass?.id
    }
  }

  // ---------------------------------------------------------------------------
  // Prestige
  // ---------------------------------------------------------------------------

  /**
   * Returns the current prestige configuration.
   */
  getPrestigeConfig(): PrestigeConfig {
    return { ...this.prestigeConfig }
  }

  /**
   * Updates the prestige configuration.
   */
  setPrestigeConfig(config: Partial<PrestigeConfig>): void {
    this.prestigeConfig = { ...this.prestigeConfig, ...config }
  }

  /**
   * Checks if the player can prestige given their level and current prestige.
   */
  canPrestige(level: number, currentPrestigeLevel: number): boolean {
    if (!this.prestigeConfig.enabled) return false
    if (currentPrestigeLevel >= this.prestigeConfig.maxPrestige) return false
    if (level < this.prestigeConfig.minLevelToPrestige) return false
    return true
  }

  /**
   * Computes the prestige state for a player.
   */
  computePrestigeState(level: number, prestigeLevel: number, totalPrestigePoints: number): PrestigeState {
    const canPrestige = this.canPrestige(level, prestigeLevel)
    const bonusMultiplier = 1 + prestigeLevel * this.prestigeConfig.bonusPerPrestige

    return {
      level: prestigeLevel,
      totalPrestigePoints,
      canPrestige,
      bonusMultiplier,
      lastPrestigeAt: null
    }
  }

  /**
   * Prestiges the player, resetting level and granting bonuses.
   * Returns the prestige event.
   */
  prestige(level: number, prestigeLevel: number): PrestigeEvent {
    if (!this.canPrestige(level, prestigeLevel)) {
      throw new Error('Cannot prestige: requirements not met')
    }

    const newPrestigeLevel = prestigeLevel + 1
    const bonusMultiplier = 1 + newPrestigeLevel * this.prestigeConfig.bonusPerPrestige
    const now = new Date().toISOString() as ISODateString

    const event: PrestigeEvent = {
      previousPrestigeLevel: prestigeLevel,
      newPrestigeLevel,
      bonusMultiplier,
      xpReset: this.prestigeConfig.xpResetOnPrestige,
      at: now
    }

    this.prestigeListeners.forEach((listener) => {
      try { listener(event) } catch (e) { console.error('[LevelingService] prestige listener error:', e) }
    })

    return event
  }

  /**
   * Registers a callback for prestige events.
   */
  onPrestige(callback: (event: PrestigeEvent) => void): () => void {
    this.prestigeListeners.add(callback)
    return () => { this.prestigeListeners.delete(callback) }
  }

  // ---------------------------------------------------------------------------
  // Level History
  // ---------------------------------------------------------------------------

  /**
   * Records a level-up event in history.
   */
  recordLevelUp(entry: Omit<LevelHistoryEntry, 'id' | 'createdAt'>): LevelHistoryEntry {
    const now = new Date().toISOString() as ISODateString
    const historyEntry: LevelHistoryEntry = {
      ...entry,
      id: `level-history-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      createdAt: now
    }
    this.levelHistory.unshift(historyEntry)
    this.trimHistory()
    return historyEntry
  }

  /**
   * Gets the level history.
   */
  getLevelHistory(limit?: number): LevelHistoryEntry[] {
    if (limit) {
      return this.levelHistory.slice(0, limit)
    }
    return [...this.levelHistory]
  }

  /**
   * Clears the level history.
   */
  clearLevelHistory(): void {
    this.levelHistory = []
  }

  // ---------------------------------------------------------------------------
  // Milestones
  // ---------------------------------------------------------------------------

  /**
   * Gets all milestones.
   */
  getMilestones(): Milestone[] {
    return [...this.milestones]
  }

  /**
   * Gets a milestone by ID.
   */
  getMilestoneById(id: ID): Milestone | undefined {
    return this.milestones.find((m) => m.id === id)
  }

  /**
   * Checks which milestones have been reached given a level and prestige level.
   * Returns newly unlocked milestones.
   */
  checkMilestones(level: number, prestigeLevel: number): MilestoneCheckResult[] {
    if (!XP_CONFIG.milestones.enabled) return []

    const results: MilestoneCheckResult[] = []
    const now = new Date().toISOString() as ISODateString

    for (const milestone of this.milestones) {
      if (milestone.unlocked) continue
      if (level >= milestone.level && prestigeLevel >= milestone.prestigeLevel) {
        milestone.unlocked = true
        milestone.unlockedAt = now
        results.push({
          milestone: { ...milestone },
          newlyUnlocked: true
        })

        this.milestoneListeners.forEach((listener) => {
          try { listener(results[results.length - 1]) } catch (e) { console.error('[LevelingService] milestone listener error:', e) }
        })
      }
    }

    return results
  }

  /**
   * Registers a callback for milestone events.
   */
  onMilestoneUnlocked(callback: (result: MilestoneCheckResult) => void): () => void {
    this.milestoneListeners.add(callback)
    return () => { this.milestoneListeners.delete(callback) }
  }

  // ---------------------------------------------------------------------------
  // Rewards
  // ---------------------------------------------------------------------------

  /**
   * Gets all available rewards.
   */
  getRewards(): LevelReward[] {
    return [...this.rewards]
  }

  /**
   * Gets a reward by ID.
   */
  getRewardById(id: ID): LevelReward | undefined {
    return this.rewards.find((r) => r.id === id)
  }

  /**
   * Claims a reward by ID.
   */
  claimReward(id: ID): RewardClaimResult {
    const reward = this.rewards.find((r) => r.id === id)
    if (!reward) {
      return { reward: {} as LevelReward, success: false, message: 'Reward not found' }
    }
    if (reward.claimed) {
      return { reward, success: false, message: 'Reward already claimed' }
    }

    reward.claimed = true
    reward.claimedAt = new Date().toISOString() as ISODateString

    const result: RewardClaimResult = {
      reward: { ...reward },
      success: true,
      message: `Claimed ${reward.name}`
    }

    this.rewardListeners.forEach((listener) => {
      try { listener(result) } catch (e) { console.error('[LevelingService] reward listener error:', e) }
    })

    return result
  }

  /**
   * Registers a callback for reward claim events.
   */
  onRewardClaimed(callback: (result: RewardClaimResult) => void): () => void {
    this.rewardListeners.add(callback)
    return () => { this.rewardListeners.delete(callback) }
  }

  // ---------------------------------------------------------------------------
  // Hydration / Reset
  // ---------------------------------------------------------------------------

  /**
   * Hydrates the service with persisted state.
   */
  hydrate(data: {
    prestigeLevel?: number
    totalPrestigePoints?: number
    levelHistory?: LevelHistoryEntry[]
    milestones?: Milestone[]
    rewards?: LevelReward[]
  }): void {
    if (data.prestigeLevel !== undefined) {
      // Prestige state is managed externally; this is a no-op placeholder
    }
    if (data.levelHistory) {
      this.levelHistory = data.levelHistory
    }
    if (data.milestones) {
      this.milestones = data.milestones
    }
    if (data.rewards) {
      this.rewards = data.rewards
    }
  }

  /**
   * Exports state for persistence.
   */
  exportState(): {
    prestigeLevel: number
    totalPrestigePoints: number
    levelHistory: LevelHistoryEntry[]
    milestones: Milestone[]
    rewards: LevelReward[]
  } {
    return {
      prestigeLevel: 0,
      totalPrestigePoints: 0,
      levelHistory: this.getLevelHistory(),
      milestones: this.getMilestones(),
      rewards: this.getRewards()
    }
  }

  /**
   * Resets all leveling state.
   */
  reset(): void {
    this.levelHistory = []
    this.milestones = DEFAULT_MILESTONES.map(m => ({ ...m, unlocked: false, unlockedAt: null }))
    this.rewards = DEFAULT_REWARDS.map(r => ({ ...r, claimed: false, claimedAt: null }))
  }

  // ---------------------------------------------------------------------------
  // Internal
  // ---------------------------------------------------------------------------

  /** Trim old history entries to prevent memory issues */
  private trimHistory(): void {
    const MAX_HISTORY = 10000
    if (this.levelHistory.length > MAX_HISTORY) {
      this.levelHistory = this.levelHistory.slice(-MAX_HISTORY)
    }
  }
}

/** Singleton instance */
export const levelingService = new LevelingService()
