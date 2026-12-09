/**
 * SOLO LEVELING - CollectionsPage
 *
 * Main collections page: overview stats, toolbar (search/filter/sort),
 * and category-grouped item grids. Hydrates the inventory on mount.
 *
 * Route: /collections
 */

import type { FC } from 'react'
import { useMemo } from 'react'
import { useCollections } from '../hooks'
import { COLLECTION_CATEGORIES } from '../constants'
import { CollectionToolbar } from '../components/CollectionToolbar'
import { CollectionsOverview } from '../components/CollectionsOverview'
import { CollectionCategorySection } from '../components/CollectionCategorySection'
import { CollectionEmptyState } from '../components/CollectionEmptyState'

/**
 * Builds lookup maps for item unlock/favorite/can-unlock state.
 */
function buildItemMaps(
  items: ReturnType<typeof useCollections>['items'],
  unlocks: ReturnType<typeof useCollections>['unlocks'],
  favorites: ReturnType<typeof useCollections>['favorites']
) {
  const unlockedMap: Record<string, boolean> = {}
  const favoriteMap: Record<string, boolean> = {}
  const canUnlockMap: Record<string, boolean> = {}
  const unlockedSet = new Set(unlocks.unlockedIds)

  for (const item of items) {
    const unlocked = item.defaultUnlocked || unlockedSet.has(item.id)
    unlockedMap[item.id] = unlocked
    favoriteMap[item.id] = favorites.favoriteIds.includes(item.id)

    if (unlocked) {
      canUnlockMap[item.id] = false
    } else if (item.unlockDate && new Date() < new Date(item.unlockDate)) {
      canUnlockMap[item.id] = false
    } else if ((item.prerequisites ?? []).some((pid) => !unlockedSet.has(pid))) {
      canUnlockMap[item.id] = false
    } else {
      canUnlockMap[item.id] = true
    }
  }

  return { unlockedMap, favoriteMap, canUnlockMap }
}

/**
 * Collections page: overview + toolbar + category sections.
 */
const CollectionsPage: FC = () => {
  const {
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
    isFiltering,
    isLoading,
    error,
    setSearchQuery,
    setActiveCategory,
    setActiveRarity,
    setActiveStatus,
    setSortKey,
    toggleFavorite,
    unlockItem
  } = useCollections()

  const { unlockedMap, favoriteMap, canUnlockMap } = useMemo(
    () => buildItemMaps(items, unlocks, favorites),
    [items, unlocks, favorites]
  )

  const itemsByCategory = useMemo(() => {
    const map = new Map<string, typeof filteredItems>()
    for (const item of filteredItems) {
      const list = map.get(item.category) ?? []
      list.push(item)
      map.set(item.category, list)
    }
    return map
  }, [filteredItems])

  if (isLoading && items.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Loading collections...
      </div>
    )
  }

  if (error && items.length === 0) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        Failed to load collections: {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Collections</h1>
        <p className="text-muted-foreground">
          Badges, titles, frames, themes, weapons, pets, music, wallpapers, and icons.
        </p>
      </div>

      <CollectionsOverview progress={progress} />

      <CollectionToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        activeRarity={activeRarity}
        onRarityChange={setActiveRarity}
        activeStatus={activeStatus}
        onStatusChange={setActiveStatus}
        sortKey={sortKey}
        onSortChange={setSortKey}
      />

      {filteredItems.length === 0 ? (
        <CollectionEmptyState isFiltering={isFiltering} />
      ) : activeCategory ? (
        <CollectionCategorySection
          category={COLLECTION_CATEGORIES.find((c) => c.id === activeCategory)!}
          items={filteredItems}
          unlockedMap={unlockedMap}
          favoriteMap={favoriteMap}
          canUnlockMap={canUnlockMap}
          onToggleFavorite={toggleFavorite}
          onUnlock={unlockItem}
        />
      ) : (
        <div className="space-y-8">
          {COLLECTION_CATEGORIES.map((category) => {
            const catItems = itemsByCategory.get(category.id) ?? []
            if (catItems.length === 0) return null
            return (
              <CollectionCategorySection
                key={category.id}
                category={category}
                items={catItems}
                unlockedMap={unlockedMap}
                favoriteMap={favoriteMap}
                canUnlockMap={canUnlockMap}
                onToggleFavorite={toggleFavorite}
                onUnlock={unlockItem}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export default CollectionsPage