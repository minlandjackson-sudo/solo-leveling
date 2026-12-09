/**
 * SOLO LEVELING - Collections Sort Utilities
 *
 * Pure functions for sorting collection items by various keys.
 */

import type { CollectionItem, CollectionSortKey, CollectionUnlocks } from '../types'
import { COLLECTION_RARITY_MAP } from '../constants/categories'

/**
 * Sorts a list of collection items by the given key.
 *
 * @param items - Items to sort (a new array is returned)
 * @param key - Sort key
 * @param unlocks - Unlock tracking (used by 'acquired')
 * @returns A new, sorted array
 */
export function sortItems(
  items: CollectionItem[],
  key: CollectionSortKey,
  unlocks: CollectionUnlocks = { unlockedIds: [], unlockedAt: {} }
): CollectionItem[] {
  const sorted = [...items]

  switch (key) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))

    case 'rarity':
      return sorted.sort((a, b) => {
        const rarityDiff =
          (COLLECTION_RARITY_MAP[b.rarity]?.order ?? 0) -
          (COLLECTION_RARITY_MAP[a.rarity]?.order ?? 0)
        if (rarityDiff !== 0) return rarityDiff
        return a.sortOrder - b.sortOrder
      })

    case 'acquired':
      return sorted.sort((a, b) => {
        const aTime = a.defaultUnlocked
          ? new Date('2000-01-01T00:00:00Z').getTime()
          : unlocks.unlockedAt[a.id]
            ? new Date(unlocks.unlockedAt[a.id]).getTime()
            : 0
        const bTime = b.defaultUnlocked
          ? new Date('2000-01-01T00:00:00Z').getTime()
          : unlocks.unlockedAt[b.id]
            ? new Date(unlocks.unlockedAt[b.id]).getTime()
            : 0
        return bTime - aTime
      })

    case 'default':
    default:
      // Preserve category grouping + per-category sortOrder
      return sorted.sort((a, b) => {
        if (a.category !== b.category) return a.category.localeCompare(b.category)
        return a.sortOrder - b.sortOrder
      })
  }
}

