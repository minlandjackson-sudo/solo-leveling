/**
 * SOLO LEVELING - CollectionGrid Component
 *
 * Responsive grid of CollectionCards for the collections page.
 */
import type { FC } from 'react'
import { cn } from '@/utils/cn'
import type { CollectionItem } from '../types'
import { CollectionCard } from './CollectionCard'

export interface CollectionGridProps {
  /** Items to display */
  items: CollectionItem[]
  /** Map of item id -> unlocked status */
  unlockedMap: Record<string, boolean>
  /** Map of item id -> favorite status */
  favoriteMap: Record<string, boolean>
  /** Map of item id -> can-unlock status */
  canUnlockMap: Record<string, boolean>
  /** Called when an item's favorite is toggled */
  onToggleFavorite?: (id: string) => void
  /** Called when an item is unlocked */
  onUnlock?: (id: string) => void
  /** Optional class name override */
  className?: string
}

/**
 * Responsive grid of collection item cards.
 */
export const CollectionGrid: FC<CollectionGridProps> = ({
  items,
  unlockedMap,
  favoriteMap,
  canUnlockMap,
  onToggleFavorite,
  onUnlock,
  className
}) => {
  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {items.map((item) => (
        <CollectionCard
          key={item.id}
          item={item}
          unlocked={unlockedMap[item.id] ?? false}
          favorite={favoriteMap[item.id] ?? false}
          canUnlock={canUnlockMap[item.id] ?? false}
          onToggleFavorite={onToggleFavorite}
          onUnlock={onUnlock}
        />
      ))}
    </div>
  )
}