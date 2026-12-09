/**
 * SOLO LEVELING - Collections Filter Utilities
 *
 * Pure functions for filtering collection items by search query,
 * category, rarity, unlock status, and favorites. Case-insensitive
 * across name, description, and tags.
 */

import type {
  CollectionCategoryId,
  CollectionFavorites,
  CollectionItem,
  CollectionRarity,
  CollectionStatus,
  CollectionUnlocks
} from '../types'

/**
 * Normalizes a search query for matching.
 *
 * @param query - Raw query
 * @returns Lowercased, trimmed query
 */
export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase()
}

/**
 * Returns whether a single item matches a search query.
 * Searches name, description, and tags.
 *
 * @param item - Item to test
 * @param normalizedQuery - Pre-normalized query
 * @returns True if the item matches
 */
export function itemMatchesQuery(
  item: CollectionItem,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true

  const haystack = [item.name, item.description, ...(item.tags ?? [])]
    .join(' ')
    .toLowerCase()

  return haystack.includes(normalizedQuery)
}

/**
 * Returns whether an item is currently unlocked (either by default
 * or explicitly unlocked).
 */
export function isItemUnlocked(
  item: CollectionItem,
  unlocks: CollectionUnlocks
): boolean {
  return item.defaultUnlocked || unlocks.unlockedIds.includes(item.id)
}

/**
 * Returns whether an item is currently favorited.
 */
export function isItemFavorite(
  item: CollectionItem,
  favorites: CollectionFavorites
): boolean {
  return favorites.favoriteIds.includes(item.id)
}

/**
 * Evaluates whether an item can be unlocked right now.
 * - Must not already be unlocked
 * - Unlock date gate must have passed (if set)
 * - All prerequisites must be unlocked
 */
export function canUnlockItem(
  item: CollectionItem,
  unlocks: CollectionUnlocks
): boolean {
  if (isItemUnlocked(item, unlocks)) return false

  // Future unlock date gate
  if (item.unlockDate) {
    if (new Date() < new Date(item.unlockDate)) return false
  }

  // Prerequisite gate
  for (const prereqId of item.prerequisites ?? []) {
    if (!unlocks.unlockedIds.includes(prereqId)) return false
  }

  return true
}

/**
 * Filters a list of items by the given criteria.
 *
 * @param items - All catalog items
 * @param opts - Filter options
 * @returns Filtered items
 */
export function filterItems(
  items: CollectionItem[],
  opts: {
    query?: string
    category?: CollectionCategoryId | null
    rarity?: CollectionRarity | null
    status?: CollectionStatus
    unlocks?: CollectionUnlocks
    favorites?: CollectionFavorites
  } = {}
): CollectionItem[] {
  const {
    query = '',
    category = null,
    rarity = null,
    status = 'all',
    unlocks = { unlockedIds: [], unlockedAt: {} },
    favorites = { favoriteIds: [] }
  } = opts

  const normalized = normalizeQuery(query)

  return items.filter((item) => {
    // Search
    if (!itemMatchesQuery(item, normalized)) return false

    // Category
    if (category && item.category !== category) return false

    // Rarity
    if (rarity && item.rarity !== rarity) return false

    // Status
    if (status === 'unlocked' && !isItemUnlocked(item, unlocks)) return false
    if (status === 'locked' && isItemUnlocked(item, unlocks)) return false
    if (status === 'favorites' && !isItemFavorite(item, favorites)) return false

    return true
  })
}

