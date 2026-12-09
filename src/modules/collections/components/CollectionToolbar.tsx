/**
 * SOLO LEVELING - CollectionToolbar Component
 *
 * Toolbar for searching, filtering (category/rarity/status), and sorting
 * the collection grid.
 */

import type { FC } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import type {
  CollectionCategoryId,
  CollectionRarity,
  CollectionSortKey,
  CollectionStatus
} from '../types'
import {
  COLLECTION_CATEGORIES,
  COLLECTION_RARITIES,
  COLLECTION_STATUS_LABELS,
  COLLECTION_SORT_LABELS
} from '../constants'

export interface CollectionToolbarProps {
  /** Current search query */
  searchQuery: string
  /** Called when the search query changes */
  onSearchChange: (query: string) => void
  /** Active category filter (null = all) */
  activeCategory: CollectionCategoryId | null
  /** Called when the category filter changes */
  onCategoryChange: (category: CollectionCategoryId | null) => void
  /** Active rarity filter (null = all) */
  activeRarity: CollectionRarity | null
  /** Called when the rarity filter changes */
  onRarityChange: (rarity: CollectionRarity | null) => void
  /** Active status filter */
  activeStatus: CollectionStatus
  /** Called when the status filter changes */
  onStatusChange: (status: CollectionStatus) => void
  /** Active sort key */
  sortKey: CollectionSortKey
  /** Called when the sort key changes */
  onSortChange: (key: CollectionSortKey) => void
  /** Optional class name override */
  className?: string
}

/**
 * Toolbar controlling search, filters, and sorting for the collection grid.
 */
export const CollectionToolbar: FC<CollectionToolbarProps> = ({
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  activeRarity,
  onRarityChange,
  activeStatus,
  onStatusChange,
  sortKey,
  onSortChange,
  className
}) => {
  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search collections..."
            className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-8 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          value={activeRarity ?? ''}
          onChange={(e) => onRarityChange((e.target.value || null) as CollectionRarity | null)}
          className="rounded-md border border-border bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-primary"
        >
          <option value="">All Rarities</option>
          {COLLECTION_RARITIES.map((rarity) => (
            <option key={rarity.id} value={rarity.id}>
              {rarity.name}
            </option>
          ))}
        </select>

        <select
          value={activeStatus}
          onChange={(e) => onStatusChange(e.target.value as CollectionStatus)}
          className="rounded-md border border-border bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-primary"
        >
          {(Object.keys(COLLECTION_STATUS_LABELS) as CollectionStatus[]).map((status) => (
            <option key={status} value={status}>
              {COLLECTION_STATUS_LABELS[status]}
            </option>
          ))}
        </select>

        <select
          value={sortKey}
          onChange={(e) => onSortChange(e.target.value as CollectionSortKey)}
          className="rounded-md border border-border bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-primary"
        >
          {(Object.keys(COLLECTION_SORT_LABELS) as CollectionSortKey[]).map((key) => (
            <option key={key} value={key}>
              {COLLECTION_SORT_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onCategoryChange(null)}
          className={cn(
            'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
            activeCategory === null
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border bg-card text-muted-foreground hover:text-foreground'
          )}
        >
          All
        </button>
        {COLLECTION_CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => onCategoryChange(activeCategory === category.id ? null : category.id)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              activeCategory === category.id
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            )}
          >
            {category.name}
          </button>
        ))}
      </div>
    </div>
  )
}