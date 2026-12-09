/**
 * SOLO LEVELING - CollectionCategorySection Component
 * Section header + grid for a single collection category.
 */
import type { FC } from 'react'
import type { CollectionCategory, CollectionItem } from '../types'
import { CollectionGrid } from './CollectionGrid'

export interface CollectionCategorySectionProps {
  category: CollectionCategory
  items: CollectionItem[]
  unlockedMap: Record<string, boolean>
  favoriteMap: Record<string, boolean>
  canUnlockMap: Record<string, boolean>
  onToggleFavorite?: (id: string) => void
  onUnlock?: (id: string) => void
}

export const CollectionCategorySection: FC<CollectionCategorySectionProps> = ({
  category,
  items,
  unlockedMap,
  favoriteMap,
  canUnlockMap,
  onToggleFavorite,
  onUnlock
}) => {
  if (items.length === 0) return null

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: `hsl(${category.color})` }}
        />
        <h2 className="text-sm font-semibold text-foreground">{category.name}</h2>
        <span className="text-xs text-muted-foreground">{items.length} items</span>
      </div>
      <CollectionGrid
        items={items}
        unlockedMap={unlockedMap}
        favoriteMap={favoriteMap}
        canUnlockMap={canUnlockMap}
        onToggleFavorite={onToggleFavorite}
        onUnlock={onUnlock}
      />
    </section>
  )
}