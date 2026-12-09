/**
 * SOLO LEVELING - Achievement Engine
 *
 * The core engine powering the Achievement System.
 *
 * Features:
 * - **Future registration system** — any module can call
 *   `registerAchievement(definition)` / `registerAchievements([...])`
 *   to add new achievements at runtime (everything is configuration-driven).
 * - **Automatic unlocking** — requirements are evaluated after every
 *   progress update; when all requirements are met (and any unlock-date
 *   gate + prerequisites have passed), the achievement unlocks, rewards
 *   XP and coins, and emits an unlock event.
 * - **Progress tracking** — generic `trackProgress` / `setProgress` APIs
 *   plus `recordEvent(type, value, meta)` which maps domain events to
 *   requirement types.
 * - **Event-driven hooks** — automatically subscribes to the XP manager
 *   (`onXPChange`, `onLevelUp`) so XP/level achievements unlock without
 *   any manual wiring.
 *
 * @example
 * ```ts
 * import { achievementEngine } from '@/modules/player/services'
 *
 * // Register a new achievement at runtime
 * achievementEngine.registerAchievement({
 *   id: 'my-custom',
 *   title: 'My Custom',
 *   description: 'Do the thing',
 *   category: 'productivity',
 *   xpReward: 100,
 *   coinReward: 25,
 *   difficulty: 'easy',
 *   rarity: 'common',
 *   requirements: [{ type: 'task', target: 5, label: 'Tasks' }],
 *   isHidden: false,
 *   prerequisites: [],
 *   unlockDate: null,
 *   createdAt: new Date().toISOString()
 * })
 *
 * // Report progress from any module
 * achievementEngine.recordEvent('task', 1)
 * ```
 */

import type { ID, ISODateString } from '@/types'
import type {
  Achievement,
  AchievementDefinition,
  AchievementProgress,
  AchievementProgressEvent,
  AchievementUnlockEvent,
  AchievementEventType,
  AchievementRequirement
} from '../types'
import { xpService } from './xp-service'
import { xpManager } from './xp-manager'
import type { XPChangeEvent, LevelUpEvent } from '../types'
import type { AchievementCategoryId } from '../types'

// -----------------------------------------------------------------------------
// Engine Errors
// -----------------------------------------------------------------------------

/** Base error for the achievement engine */
export class AchievementEngineError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AchievementEngineError'
  }
}

/** Thrown when registering a duplicate achievement id */
export class DuplicateAchievementError extends AchievementEngineError {
  constructor(id: ID) {
    super(`Achievement already registered: ${id}`)
    this.name = 'DuplicateAchievementError'
  }
}

/** Thrown when referencing an unknown achievement */
export class AchievementNotFoundError extends AchievementEngineError {
  constructor(id: ID) {
    super(`Achievement not found: ${id}`)
    this.name = 'AchievementNotFoundError'
  }
}

// -----------------------------------------------------------------------------
// Engine
// -----------------------------------------------------------------------------

export class AchievementEngine {
  private definitions = new Map<ID, AchievementDefinition>()
  private achievements = new Map<ID, Achievement>()
  private progressMap = new Map<ID, AchievementProgress>()
  private unlockListeners = new Set<(event: AchievementUnlockEvent) => void>()
  private progressListeners = new Set<(event: AchievementProgressEvent) => void>()

  /** Guards against re-entrant XP awards causing infinite loops */
  private isDispatching = false
  private registeredWithXPManager = false

  // ---------------------------------------------------------------------------
  // Registration System
  // ---------------------------------------------------------------------------

  /**
   * Registers a single achievement definition.
   * Idempotent-safe: re-registering the same id updates the definition
   * but preserves existing unlock state.
   */
  registerAchievement(definition: AchievementDefinition): Achievement {
    if (this.definitions.has(definition.id)) {
      // Update the existing definition but keep progress
      this.definitions.set(definition.id, definition)
      const achievement = this.toAchievement(definition)
      this.achievements.set(achievement.id, achievement)

      const existing = this.progressMap.get(achievement.id)
      if (existing) {
        const updated: AchievementProgress = {
          ...existing,
          achievement,
          requirements: achievement.requirements.map((r) => ({
            ...r,
            current: 0
          }))
        }
        this.progressMap.set(achievement.id, updated)
      }
      return achievement
    }

    const achievement = this.toAchievement(definition)
    this.definitions.set(definition.id, definition)
    this.achievements.set(achievement.id, achievement)

    // Initialize empty progress
    if (!this.progressMap.has(achievement.id)) {
      this.progressMap.set(achievement.id, this.createInitialProgress(achievement))
    }

    return achievement
  }

  /**
   * Registers multiple achievement definitions at once.
   */
  registerAchievements(definitions: AchievementDefinition[]): Achievement[] {
    return definitions.map((definition) => this.registerAchievement(definition))
  }

  /**
   * Returns all registered achievements.
   */
  getAllAchievements(): Achievement[] {
    return Array.from(this.achievements.values())
  }

  /**
   * Returns a single achievement by id.
   */
  getAchievement(id: ID): Achievement | undefined {
    return this.achievements.get(id)
  }

  /**
   * Returns all achievements in a given category.
   */
  getAchievementsByCategory(category: AchievementCategoryId): Achievement[] {
    return this.getAllAchievements().filter((a) => a.category === category)
  }

  /**
   * Returns the number of registered achievements.
   */
  getCount(): number {
    return this.achievements.size
  }

  // ---------------------------------------------------------------------------
  // Progress Tracking
  // ---------------------------------------------------------------------------

  /**
   * Returns the current progress for an achievement.
   */
  getProgress(id: ID): AchievementProgress | undefined {
    return this.progressMap.get(id)
  }

  /**
   * Returns progress for all registered achievements.
   */
  getAllProgress(): AchievementProgress[] {
    return Array.from(this.progressMap.values())
  }

  /**
   * Increments progress for an achievement's requirement(s) of the given type.
   *
   * @param id - Achievement id
   * @param eventType - Requirement event type to advance
   * @param amount - Amount to add (default 1)
   * @param key - Optional key filter (only matching requirements advance)
   */
  trackProgress(id: ID, eventType: AchievementEventType, amount = 1, key?: string): AchievementProgress | undefined {
    const progress = this.progressMap.get(id)
    if (!progress || progress.unlocked) return progress

    const now = new Date().toISOString() as ISODateString
    let changed = false

    const requirements = progress.requirements.map((requirement) => {
      if (requirement.type !== eventType) return requirement
      if (key && requirement.key && requirement.key !== key) return requirement
      const next = Math.min(requirement.target, (requirement.current ?? 0) + amount)
      if (next !== requirement.current) changed = true
      return { ...requirement, current: next }
    })

    if (!changed) return progress

    const updated = this.recomputeProgress({
      ...progress,
      requirements,
      lastUpdatedAt: now
    })

    this.progressMap.set(id, updated)
    this.emitProgress({ achievement: updated.achievement, progress: updated })

    if (updated.unlocked) {
      this.performUnlock(updated)
    }

    return updated
  }

  /**
   * Sets absolute progress for an achievement's requirement(s).
   */
  setProgress(id: ID, eventType: AchievementEventType, value: number, key?: string): AchievementProgress | undefined {
    const progress = this.progressMap.get(id)
    if (!progress || progress.unlocked) return progress

    const now = new Date().toISOString() as ISODateString
    let changed = false

    const requirements = progress.requirements.map((requirement) => {
      if (requirement.type !== eventType) return requirement
      if (key && requirement.key && requirement.key !== key) return requirement
      const next = Math.max(0, Math.min(requirement.target, value))
      if (next !== requirement.current) changed = true
      return { ...requirement, current: next }
    })

    if (!changed) return progress

    const updated = this.recomputeProgress({
      ...progress,
      requirements,
      lastUpdatedAt: now
    })

    this.progressMap.set(id, updated)
    this.emitProgress({ achievement: updated.achievement, progress: updated })

    if (updated.unlocked) {
      this.performUnlock(updated)
    }

    return updated
  }

  /**
   * Records a domain event and advances any achievement with a matching
   * requirement. This is the primary API for other modules to feed the
   * engine (quests, habits, focus, journal, books, coins, custom...).
   */
  recordEvent(eventType: AchievementEventType, value = 1, meta?: { key?: string; amount?: number }): void {
    const amount = meta?.amount ?? value
    for (const achievement of this.achievements.values()) {
      const progress = this.progressMap.get(achievement.id)
      if (!progress || progress.unlocked) continue

      const matches = progress.requirements.some(
        (requirement) =>
          requirement.type === eventType &&
          (!meta?.key || !requirement.key || requirement.key === meta.key)
      )
      if (!matches) continue

      this.trackProgress(achievement.id, eventType, amount, meta?.key)
    }
  }

  // ---------------------------------------------------------------------------
  // Evaluation & Unlocking
  // ---------------------------------------------------------------------------

  /**
   * Evaluates a single achievement against its requirements and unlocks it
   * if everything is satisfied. Safe to call repeatedly.
   */
  evaluate(id: ID): AchievementUnlockEvent | null {
    const progress = this.progressMap.get(id)
    if (!progress || progress.unlocked) return null

    const updated = this.recomputeProgress(progress)
    if (!updated.unlocked) {
      this.progressMap.set(id, updated)
      return null
    }

    this.progressMap.set(id, updated)
    this.emitProgress({ achievement: updated.achievement, progress: updated })
    return this.performUnlock(updated)
  }

  /**
   * Evaluates all registered achievements. Returns the events for any
   * newly unlocked achievements. Useful on startup / hydration.
   */
  evaluateAll(): AchievementUnlockEvent[] {
    const events: AchievementUnlockEvent[] = []
    for (const achievement of this.achievements.values()) {
      const event = this.evaluate(achievement.id)
      if (event) events.push(event)
    }
    return events
  }

  /**
   * Performs the unlock: marks unlocked, awards XP + coins, emits events.
   * The `isDispatching` guard prevents re-entrant XP awards (XP-triggered
   * achievements that also award XP) from causing infinite loops.
   */
  private performUnlock(progress: AchievementProgress): AchievementUnlockEvent {
    const now = new Date().toISOString() as ISODateString
    const unlocked: AchievementProgress = {
      ...progress,
      current: progress.target,
      percent: 100,
      unlocked: true,
      unlockedAt: now,
      lastUpdatedAt: now,
      requirements: progress.requirements.map((r) => ({
        ...r,
        current: r.target
      }))
    }

    this.progressMap.set(unlocked.achievement.id, unlocked)

    const event: AchievementUnlockEvent = {
      achievement: unlocked.achievement,
      unlockedAt: now,
      xpReward: unlocked.achievement.xpReward,
      coinReward: unlocked.achievement.coinReward
    }

    // Emit progress + unlock events before awarding XP so listeners can react
    this.emitProgress({ achievement: unlocked.achievement, progress: unlocked })
    this.emitUnlock(event)

    // Award XP reward (guarded against re-entrancy). Coins are tracked by
    // the store so we don't double-count via nested XP awards.
    if (!this.isDispatching && unlocked.achievement.xpReward > 0) {
      this.isDispatching = true
      try {
        xpService.awardXP({
          amount: unlocked.achievement.xpReward,
          source: { id: 'achievement', name: 'Achievement', baseXP: 150 },
          reason: `Achievement: ${unlocked.achievement.title}`
        })
      } catch (error) {
        console.error('[AchievementEngine] Failed to award XP reward:', error)
      } finally {
        this.isDispatching = false
      }
    }

    return event
  }

  // ---------------------------------------------------------------------------
  // Requirement / Progress computation
  // ---------------------------------------------------------------------------

  /**
   * Recomputes aggregate progress and unlock status from the per-requirement
   * progress snapshot.
   */
  private recomputeProgress(progress: AchievementProgress): AchievementProgress {
    const requirements = progress.requirements
    const total = requirements.reduce((sum, r) => sum + r.target, 0)
    const current = requirements.reduce((sum, r) => sum + (r.current ?? 0), 0)
    const allMet = requirements.length > 0 && requirements.every((r) => (r.current ?? 0) >= r.target)

    // Unlock-date gate: cannot unlock before the configured date
    const unlockDate = progress.achievement.unlockDate
    const dateAllowed = unlockDate ? new Date() >= new Date(unlockDate) : true

    // Prerequisite gate: all prerequisites must already be unlocked
    const prereqs = progress.achievement.prerequisites ?? []
    const prereqsMet = prereqs.every((pid) => this.progressMap.get(pid)?.unlocked)

    const percent = total > 0 ? Math.min(Math.round((current / total) * 100), 100) : 0
    const unlocked = allMet && dateAllowed && prereqsMet

    return {
      ...progress,
      current,
      target: total,
      percent,
      unlocked
    }
  }

  /**
   * Creates the initial (empty) progress record for a fresh achievement.
   */
  private createInitialProgress(achievement: Achievement): AchievementProgress {
    const now = new Date().toISOString() as ISODateString
    return {
      achievement,
      current: 0,
      target: achievement.requirements.reduce((sum, r) => sum + r.target, 0),
      percent: 0,
      unlocked: false,
      unlockedAt: null,
      requirements: achievement.requirements.map((r) => ({ ...r, current: 0 })),
      lastUpdatedAt: now
    }
  }

  /**
   * Converts a configuration definition into a runtime Achievement.
   */
  private toAchievement(definition: AchievementDefinition): Achievement {
    return {
      id: definition.id,
      title: definition.title,
      description: definition.description,
      category: definition.category,
      icon: definition.icon,
      xpReward: definition.xpReward,
      coinReward: definition.coinReward,
      difficulty: definition.difficulty,
      rarity: definition.rarity,
      requirements: definition.requirements.map((r) => ({ ...r })),
      isHidden: definition.isHidden,
      prerequisites: definition.prerequisites ?? [],
      unlockDate: definition.unlockDate ?? null,
      createdAt: definition.createdAt
    }
  }

  // ---------------------------------------------------------------------------
  // Event System
  // ---------------------------------------------------------------------------

  /**
   * Subscribes to achievement unlock events. Returns an unsubscribe function.
   */
  onUnlock(callback: (event: AchievementUnlockEvent) => void): () => void {
    this.unlockListeners.add(callback)
    return () => this.unlockListeners.delete(callback)
  }

  /**
   * Subscribes to achievement progress events. Returns an unsubscribe function.
   */
  onProgress(callback: (event: AchievementProgressEvent) => void): () => void {
    this.progressListeners.add(callback)
    return () => this.progressListeners.delete(callback)
  }

  private emitUnlock(event: AchievementUnlockEvent): void {
    this.unlockListeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('[AchievementEngine] unlock listener error:', error)
      }
    })
  }

  private emitProgress(event: AchievementProgressEvent): void {
    this.progressListeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('[AchievementEngine] progress listener error:', error)
      }
    })
  }

  // ---------------------------------------------------------------------------
  // XP Manager Integration (Automatic Unlocking)
  // ---------------------------------------------------------------------------

  /**
   * Wires the engine to the XP manager so `xp` and `level` achievements
   * unlock automatically. Safe to call multiple times (idempotent).
   */
  subscribeToXPManager(): void {
    if (this.registeredWithXPManager) return
    this.registeredWithXPManager = true

    xpManager.onXPChange((event: XPChangeEvent) => {
      // XP-total achievements advance on positive XP gains
      if (event.transaction.amount > 0) {
        this.recordEvent('xp', 0, { amount: event.transaction.amount })
      }
      // Level achievements use the absolute level
      this.recordEvent('level', 0, { amount: event.newLevel })
    })

    xpManager.onLevelUp((event: LevelUpEvent) => {
      this.recordEvent('level', 0, { amount: event.newLevel })
    })
  }

  // ---------------------------------------------------------------------------
  // Hydration / Persistence
  // ---------------------------------------------------------------------------

  /**
   * Hydrates the engine from persisted progress. Definitions are re-registered
   * from configuration; only progress and unlock state are restored.
   */
  hydrate(data: { progress?: AchievementProgress[] }): void {
    if (!data.progress) return
    for (const entry of data.progress) {
      const achievement = this.achievements.get(entry.achievement.id)
      if (!achievement) continue

      const requirements: AchievementRequirement[] = achievement.requirements.map((req) => {
        const stored = entry.requirements.find((r) => r.type === req.type && r.key === req.key)
        return {
          ...req,
          current: stored?.current ?? 0
        }
      })

      const restored: AchievementProgress = {
        achievement,
        current: entry.current,
        target: entry.target,
        percent: entry.percent,
        unlocked: entry.unlocked,
        unlockedAt: entry.unlockedAt,
        requirements,
        lastUpdatedAt: entry.lastUpdatedAt
      }

      this.progressMap.set(achievement.id, restored)
    }
  }

  /**
   * Exports progress for persistence.
   */
  exportState(): { progress: AchievementProgress[] } {
    return {
      progress: this.getAllProgress()
    }
  }

  /**
   * Resets all progress and unlock state (definitions are kept).
   */
  reset(): void {
    for (const achievement of this.achievements.values()) {
      this.progressMap.set(achievement.id, this.createInitialProgress(achievement))
    }
  }
}

/** Singleton instance */
export const achievementEngine = new AchievementEngine()

