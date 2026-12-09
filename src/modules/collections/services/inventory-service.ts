/**
 * SOLO LEVELING - Collection Inventory Service
 *
 * The core inventory service for the Collections System.
 *
 * Responsibilities:
 * - Maintains the collection catalog (configuration-driven, with a
 *   runtime registration API for future items — everything is data).
 * - Tracks player unlocks + favorites.
 * - Evaluates unlock eligibility (future unlock dates, prerequisites).
 * - Computes per-category / per-rarity progress summaries.
 * - Persists unlocks + favorites as JSON in the app's `userData`
 *   storage namespace via the typed IPC bridge.
 * - Emits change events for the store/hooks/UI to react to.
 *
 * This is a singleton service class. Use the exported
 * `collectionInventoryService` instance.
 *
 * @example
 * ```ts
 * import { collectionInventoryService } from '@/modules/collections/services'
 *
 * await collectionInventoryService.ensureLoaded()
 * collectionInventoryService.unlock('weapon-katana')
 * ```
 */

import type { ID, ISODateString } from '@/types'
import type {
  CollectionCategoryId,
  CollectionFavorites,
  CollectionItem,
  CollectionProgress,
  CollectionRarity,
  CollectionState,
  CollectionUnlocks,
  CollectionUpdateEvent
} from '../types'
import { DEFAULT_COLLECTION_ITEMS } from '../constants/items'
import { COLLECTION_CATEGORIES, COLLECTION_RARITIES } from '../constants/categories'
import { canUnlockItem, isItemUnlocked } from '../utils'
import {
  CollectionItemLockedError,
  CollectionItemNotFoundError,
  InventoryServiceError
} from './errors'

// -----------------------------------------------------------------------------
// Storage Keys
// -----------------------------------------------------------------------------

/** Storage namespace used for collection data */
const STORAGE_NAMESPACE = 'userData' as const

/** File name for the collection inventory JSON */
const INVENTORY_FILE = 'collection-inventory.json'

/** Persisted shape for the inventory service */
interface PersistedInventory {
  unlocks: CollectionUnlocks
  favorites: CollectionFavorites
  version: number
}

// -----------------------------------------------------------------------------
// Inventory Service
// -----------------------------------------------------------------------------

export class CollectionInventoryService {
  private items: Map<ID, CollectionItem> = new Map()
  private unlocks: CollectionUnlocks = { unlockedIds: [], unlockedAt: {} }
  private favorites: CollectionFavorites = { favoriteIds: [] }
  private loaded = false
  private listeners = new Set<(event: CollectionUpdateEvent) => void>()

  constructor() {
    this.registerItems(DEFAULT_COLLECTION_ITEMS)
  }

  // ---------------------------------------------------------------------------
  // Catalog
  // ---------------------------------------------------------------------------

  /**
   * Registers a single collection item (idempotent-safe: re-registering
   * the same id updates the definition but preserves unlock state).
   */
  registerItem(item: CollectionItem): void {
    this.items.set(item.id, item)
  }

  /**
   * Registers multiple collection items at once.
   */
  registerItems(items: CollectionItem[]): void {
    for (const item of items) {
      this.registerItem(item)
    }
  }

  /**
   * Returns all catalog items.
   */
  getAllItems(): CollectionItem[] {
    return Array.from(this.items.values())
  }

  /**
   * Returns a single catalog item by id.
   */
  getItem(id: ID): CollectionItem | undefined {
    return this.items.get(id)
  }

  /**
   * Returns the catalog items for a given category.
   */
  getItemsByCategory(category: CollectionCategoryId): CollectionItem[] {
    return this.getAllItems().filter((item) => item.category === category)
  }

  // ---------------------------------------------------------------------------
  // Unlock / Favorite State
  // ---------------------------------------------------------------------------

  /**
   * Returns the current unlock tracking.
   */
  getUnlocks(): CollectionUnlocks {
    return {
      unlockedIds: [...this.unlocks.unlockedIds],
      unlockedAt: { ...this.unlocks.unlockedAt }
    }
  }

  /**
   * Returns the current favorite tracking.
   */
  getFavorites(): CollectionFavorites {
    return { favoriteIds: [...this.favorites.favoriteIds] }
  }

  /**
   * Returns whether an item is unlocked.
   */
  isUnlocked(id: ID): boolean {
    const item = this.items.get(id)
    if (!item) return false
    return isItemUnlocked(item, this.unlocks)
  }

  /**
   * Returns whether an item is favorited.
   */
  isFavorite(id: ID): boolean {
    return this.favorites.favoriteIds.includes(id)
  }

  /**
   * Evaluates whether an item can be unlocked right now
   * (not already unlocked, date gate passed, prerequisites met).
   */
  canUnlock(id: ID): boolean {
    const item = this.items.get(id)
    if (!item) return false
    return canUnlockItem(item, this.unlocks)
  }

  /**
   * Returns the reason an item cannot be unlocked (for UI hints).
   */
  getUnlockStatus(id: ID): {
    unlocked: boolean
    canUnlock: boolean
    reason: 'none' | 'date' | 'prerequisites' | 'already'
  } {
    const item = this.items.get(id)
    if (!item) return { unlocked: false, canUnlock: false, reason: 'none' }

    if (isItemUnlocked(item, this.unlocks)) {
      return { unlocked: true, canUnlock: false, reason: 'already' }
    }
    if (item.unlockDate && new Date() < new Date(item.unlockDate)) {
      return { unlocked: false, canUnlock: false, reason: 'date' }
    }
    if ((item.prerequisites ?? []).some((pid) => !this.unlocks.unlockedIds.includes(pid))) {
      return { unlocked: false, canUnlock: false, reason: 'prerequisites' }
    }
    return { unlocked: false, canUnlock: true, reason: 'none' }
  }

  /**
   * Unlocks an item. Throws if the item cannot be unlocked yet.
   */
  unlock(id: ID): boolean {
    const item = this.items.get(id)
    if (!item) throw new CollectionItemNotFoundError(id)

    if (this.isUnlocked(id)) return false

    const status = this.getUnlockStatus(id)
    if (!status.canUnlock) {
      const reason =
        status.reason === 'date'
          ? 'not yet available'
          : status.reason === 'prerequisites'
            ? 'prerequisites not met'
            : 'already unlocked'
      throw new CollectionItemLockedError(id, reason)
    }

    this.unlocks.unlockedIds.push(id)
    this.unlocks.unlockedAt[id] = new Date().toISOString()
    this.emit({ type: 'unlocked', itemId: id, at: new Date().toISOString() })
    return true
  }

  /**
   * Locks an item (removes it from unlocked state).
   */
  lock(id: ID): boolean {
    const idx = this.unlocks.unlockedIds.indexOf(id)
    if (idx < 0) return false
    this.unlocks.unlockedIds.splice(idx, 1)
    delete this.unlocks.unlockedAt[id]
    this.emit({ type: 'locked', itemId: id, at: new Date().toISOString() })
    return true
  }

  /**
   * Toggles an item's favorite status.
   */
  toggleFavorite(id: ID): boolean {
    const idx = this.favorites.favoriteIds.indexOf(id)
    if (idx >= 0) {
      this.favorites.favoriteIds.splice(idx, 1)
      this.emit({ type: 'unfavorited', itemId: id, at: new Date().toISOString() })
      return false
    }
    this.favorites.favoriteIds.push(id)
    this.emit({ type: 'favorited', itemId: id, at: new Date().toISOString() })
    return true
  }

  /**
   * Sets an item's favorite status explicitly.
   */
  setFavorite(id: ID, favorite: boolean): boolean {
    const currently = this.isFavorite(id)
    if (favorite === currently) return currently
    return this.toggleFavorite(id)
  }

  // ---------------------------------------------------------------------------
  // Progress
  // ---------------------------------------------------------------------------

  /**
   * Computes the overall + per-category + per-rarity progress.
   */
  getProgress(): CollectionProgress {
    const all = this.getAllItems()
    const unlocked = all.filter((item) => this.isUnlocked(item.id))
    const favorites = all.filter((item) => this.isFavorite(item.id))

    const byCategory = {} as CollectionProgress['byCategory']
    for (const cat of COLLECTION_CATEGORIES) {
      const items = all.filter((i) => i.category === cat.id)
      byCategory[cat.id] = {
        total: items.length,
        unlocked: items.filter((i) => this.isUnlocked(i.id)).length,
        favorites: items.filter((i) => this.isFavorite(i.id)).length
      }
    }

    const byRarity = {} as CollectionProgress['byRarity']
    for (const rarity of COLLECTION_RARITIES) {
      const items = all.filter((i) => i.rarity === rarity.id)
      byRarity[rarity.id] = {
        total: items.length,
        unlocked: items.filter((i) => this.isUnlocked(i.id)).length
      }
    }

    const completionPercent =
      all.length > 0 ? Math.round((unlocked.length / all.length) * 100) : 0

    return {
      totalItems: all.length,
      unlockedCount: unlocked.length,
      favoriteCount: favorites.length,
      completionPercent,
      byCategory,
      byRarity
    }
  }

  /**
   * Returns the full collection state snapshot.
   */
  getState(): CollectionState {
    return {
      items: this.getAllItems(),
      unlocks: this.getUnlocks(),
      favorites: this.getFavorites(),
      progress: this.getProgress()
    }
  }

  // ---------------------------------------------------------------------------
  // Persistence
  // ---------------------------------------------------------------------------

  /**
   * Returns the storage file path segments used for persistence.
   */
  private getStoragePath(): string[] {
    return ['collections', INVENTORY_FILE]
  }

  /**
   * Checks whether the storage IPC bridge is available.
   */
  private isStorageAvailable(): boolean {
    return typeof window !== 'undefined' && Boolean(window.soloLeveling?.storage)
  }

  /**
   * Loads persisted unlocks + favorites from storage.
   * No-op when storage is unavailable or no file exists yet.
   */
  async load(): Promise<CollectionState> {
    if (!this.isStorageAvailable()) {
      this.loaded = true
      return this.getState()
    }

    try {
      const stored = await window.soloLeveling.storage.readJson<Partial<PersistedInventory>>(
        STORAGE_NAMESPACE,
        ...this.getStoragePath()
      )
      if (stored?.unlocks) {
        this.unlocks = {
          unlockedIds: stored.unlocks.unlockedIds ?? [],
          unlockedAt: stored.unlocks.unlockedAt ?? {}
        }
      }
      if (stored?.favorites) {
        this.favorites = {
          favoriteIds: stored.favorites.favoriteIds ?? []
        }
      }
    } catch (error) {
      console.error('[CollectionInventoryService] Failed to load inventory:', error)
      throw new InventoryServiceError('Failed to load collection inventory', error)
    } finally {
      this.loaded = true
    }

    this.emit({ type: 'loaded', at: new Date().toISOString() })
    return this.getState()
  }

  /**
   * Ensures the inventory is loaded at least once (idempotent).
   */
  async ensureLoaded(): Promise<CollectionState> {
    if (this.loaded) return this.getState()
    return this.load()
  }

  /**
   * Persists the current unlocks + favorites to storage.
   */
  async persist(): Promise<void> {
    if (!this.isStorageAvailable()) return
    try {
      const payload: PersistedInventory = {
        unlocks: this.getUnlocks(),
        favorites: this.getFavorites(),
        version: 1
      }
      await window.soloLeveling.storage.writeJson(
        STORAGE_NAMESPACE,
        payload,
        ...this.getStoragePath()
      )
    } catch (error) {
      console.error('[CollectionInventoryService] Failed to persist inventory:', error)
      throw new InventoryServiceError('Failed to save collection inventory', error)
    }
  }

  /**
   * Resets all unlocks + favorites and persists.
   */
  async reset(): Promise<CollectionState> {
    this.unlocks = { unlockedIds: [], unlockedAt: {} }
    this.favorites = { favoriteIds: [] }
    await this.persist()
    this.emit({ type: 'reset', at: new Date().toISOString() })
    return this.getState()
  }

  // ---------------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------------

  /**
   * Subscribes to collection change events.
   * Returns an unsubscribe function.
   */
  onUpdate(callback: (event: CollectionUpdateEvent) => void): () => void {
    this.listeners.add(callback)
    return () => {
      this.listeners.delete(callback)
    }
  }

  /**
   * Emits a collection change event to all listeners.
   */
  private emit(event: CollectionUpdateEvent): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('[CollectionInventoryService] Listener error:', error)
      }
    })
  }
}

/** Singleton instance */
export const collectionInventoryService = new CollectionInventoryService()

