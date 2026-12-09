/**
 * SOLO LEVELING - useCollections Hook
 *
 * Composable hook exposing the Collections System to React components:
 * catalog items, unlock/favorite state, filters, sorting, search, and
 * all mutations. Automatically hydrates the inventory on first mount.
 *
 * @example
 * ```tsx
 * const {
 *   items, filteredItems, progress, isUnlocked, isFavorite,
 *   unlockItem, toggleFavorite, setSearchQuery, setSortKey
 * } = useCollections()
 * ```
 */

import { useCallback, useEffect, useMemo } from 'react'
import { useCollectionsStore } from '../store'
import type {
  CollectionCategoryId,
  CollectionFavorites,
  CollectionItem,
  CollectionRarity,
  CollectionSortKey,
  CollectionStatus,
  CollectionUnlocks
} from '../types'
import { filterItems, isItemUnlocked, isItemFavorite, canUnlockItem } from '../utils'
import { sortItems } from '../utils'
import type { ID } from '@/types'

export function useCollections() {
  const items = useCollectionsStore((s) => s.items)
  const unlocks = useCollectionsStore((s) => s.unlocks)
  const favorites = useCollectionsStore((s) => s.favorites)
  const progress = useCollectionsStore((s) => s.progress)
  const searchQuery = useCollectionsStore((s) => s.searchQuery)
  const activeCategory = useCollectionsStore((s) => s.activeCategory)
  const activeRarity = useCollectionsStore((s) => s.activeRarity)
  const activeStatus = useCollectionsStore((s) => s.activeStatus)
  const sortKey = useCollectionsStore((s) => s.sortKey)
  const isLoading = useCollectionsStore((s) => s.isLoading)
  const error = useCollectionsStore((s) => s.error)
  const hydrated = useCollectionsStore((s) => s.hydrated)

  const loadInventory = useCollectionsStore((s) => s.loadInventory)
  const unlockItem = useCollectionsStore((s) => s.unlockItem)
  const lockItem = useCollectionsStore((s) => s.lockItem)
  const toggleFavorite = useCollectionsStore((s) => s.toggleFavorite)
  const registerItems = useCollectionsStore((s) => s.registerItems)
  const resetCollection = useCollectionsStore((s) => s.resetCollection)
  const setSearchQuery = useCollectionsStore((s) => s.setSearchQuery)
  const setActiveCategory = useCollectionsStore((s) => s.setActiveCategory)
  const setActiveRarity = useCollectionsStore((s) => s.setActiveRarity)
  const setActiveStatus = useCollectionsStore((s) => s.setActiveStatus)
  const setSortKey = useCollectionsStore((s) => s.setSortKey)
  const setError = useCollectionsStore((s) => s.setError)
  const setHydrated = useCollectionsStore((s) => s.setHydrated)

  // Hydrate on first mount
  useEffect(() => {
    if (!hydrated) {
      loadInventory()
        .catch((err) => {
          setError(err instanceof Error ? err.message : 'Failed to load collections')
        })
        .finally(() => setHydrated(true))
    }
  }, [hydrated, loadInventory, setError, setHydrated])

  // Convenience helpers
  const isUnlocked = useCallback(
    (id: ID) => isItemUnlocked(items.find((i) => i.id === id) ?? { id, defaultUnlocked: false } as CollectionItem, unlocks),
    [items, unlocks]
  )

  const isFavorite = useCallback(
    (id: ID) => isItemFavorite({ id } as CollectionItem, favorites),
    [favorites]
  )

  const canUnlock = useCallback(
    (id: ID) => canUnlockItem(items.find((i) => i.id === id) ?? { id } as CollectionItem, unlocks),
    [items, unlocks]
  )

  const getItem = useCallback(
    (id: ID) => items.find((i) => i.id === id),
    [items]
  )

  // Filtered + sorted items derived from all state
  const filteredItems = useMemo(() => {
    const filtered = filterItems(items, {
      query: searchQuery,
      category: activeCategory,
      rarity: activeRarity,
      status: activeStatus,
      unlocks,
      favorites
    })
    return sortItems(filtered, sortKey, unlocks)
  }, [items, searchQuery, activeCategory, activeRarity, activeStatus, unlocks, favorites, sortKey])

  const isFiltering = searchQuery.trim().length > 0 || activeCategory !== null || activeRarity !== null || activeStatus !== 'all'

  // Per-category summaries (for category chips / headers)
  const categories = useMemo(() => {
    const map = new Map<CollectionCategoryId, { total: number; unlocked: number; favorites: number }>()
    for (const item of items) {
      const entry = map.get(item.category) ?? { total: 0, unlocked: 0, favorites: 0 }
      entry.total++
      if (isItemUnlocked(item, unlocks)) entry.unlocked++
      if (isItemFavorite(item, favorites)) entry.favorites++
      map.set(item.category, entry)
    }
    return map
  }, [items, unlocks, favorites])

  return {
    // State
    items,
    filteredItems,
    unlocks,
    favorites,
    progress,
    searchQuery,
    activeCategory,
    activeRarity,
    activeStatus,
    sortKey,
    categories,
    isFiltering,
    isLoading,
    error,
    hydrated,

    // Helpers
    isUnlocked,
    isFavorite,
    canUnlock,
    getItem,

    // Mutations
    loadInventory,
    unlockItem,
    lockItem,
    toggleFavorite,
    registerItems,
    resetCollection,

    // UI state setters
    setSearchQuery,
    setActiveCategory,
    setActiveRarity,
    setActiveStatus,
    setSortKey
  }
}

/**
 * Selector hook for a single collection item's unlock state.
 */
export function useCollectionUnlockState(id: ID): boolean {
  const items = useCollectionsStore((s) => s.items)
  const unlocks = useCollectionsStore((s) => s.unlocks)
  return useMemo(() => {
    const item = items.find((i) => i.id === id)
    return item ? isItemUnlocked(item, unlocks) : false
  }, [items, unlocks, id])
}

/**
 * Selector hook for whether an item is a favorite.
 */
export function useCollectionFavoriteState(id: ID): boolean {
  const favorites = useCollectionsStore((s) => s.favorites)
  return useMemo(
    () => favorites.favoriteIds.includes(id),
    [favorites, id]
  )
}

