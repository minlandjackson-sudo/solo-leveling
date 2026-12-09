/**
 * SOLO LEVELING - Collections System Types
 *
 * Complete type system for the Collections module: 9 collectible
 * categories (badges, titles, frames, themes, weapons, pets, music,
 * wallpapers, icons) with unlock tracking, favorites, progress
 * summaries, and persistence-friendly shapes.
 *
 * The catalog is configuration-driven (see `constants/collections.ts`)
 * and managed at runtime by the `CollectionInventoryService`.
 */

import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Categories
// -----------------------------------------------------------------------------

/** Identifier for every collectible category */
export type CollectionCategoryId =
  | 'badges'
  | 'titles'
  | 'frames'
  | 'themes'
  | 'weapons'
  | 'pets'
  | 'music'
  | 'wallpapers'
  | 'icons'

/** Metadata describing a collection category */
export interface CollectionCategory {
  /** Unique category identifier */
  id: CollectionCategoryId
  /** Display name (e.g. 'Badges') */
  name: string
  /** Short description of the category */
  description: string
  /** Lucide icon name for UI rendering */
  icon: string
  /** Accent HSL color used in the UI */
  color: string
  /** Display order (ascending) */
  order: number
}

// -----------------------------------------------------------------------------
// Rarity
// -----------------------------------------------------------------------------

/** Rarity tiers for collectibles (common → mythic) */
export type CollectionRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythic'

/** Metadata for a rarity tier */
export interface CollectionRarityInfo {
  id: CollectionRarity
  name: string
  /** Order used for sorting (common → mythic) */
  order: number
  /** HSL color (no wrapper) used for borders/glow */
  color: string
}

// -----------------------------------------------------------------------------
// Filters & Sorting
// -----------------------------------------------------------------------------

/** Unlock-status filter used by the toolbar */
export type CollectionStatus = 'all' | 'unlocked' | 'locked' | 'favorites'

/** Sort keys supported by the collections page */
export type CollectionSortKey = 'default' | 'name' | 'rarity' | 'acquired'

// -----------------------------------------------------------------------------
// Catalog Item (Configuration)
// -----------------------------------------------------------------------------

/**
 * A single collectible entry in the catalog.
 * Everything is data-driven: rarity, tags, unlock rules, hints.
 * New items can be registered at runtime via the inventory service.
 */
export interface CollectionItem {
  /** Unique item identifier */
  id: ID
  /** Display name */
  name: string
  /** Short description shown on the card */
  description: string
  /** Category this item belongs to */
  category: CollectionCategoryId
  /** Rarity tier */
  rarity: CollectionRarity
  /** Lucide icon name for UI rendering */
  icon: string
  /** Optional accent override (HSL color) */
  accent?: string
  /** Tags for filtering/searching */
  tags: string[]
  /** Whether this item is unlocked from the very start */
  defaultUnlocked: boolean
  /** Optional ISO date before which this item cannot unlock (null = no gate) */
  unlockDate: ISODateString | null
  /** Optional hint shown to players who haven't unlocked the item yet */
  unlockHint?: string
  /** Optional item IDs that must be unlocked first */
  prerequisites: ID[]
  /** Display order within its category (ascending) */
  sortOrder: number
  /** When this item was added to the catalog */
  createdAt: ISODateString
}

// -----------------------------------------------------------------------------
// Player Progress
// -----------------------------------------------------------------------------

/** Tracks which collection items a player has unlocked */
export interface CollectionUnlocks {
  /** Item IDs that are unlocked */
  unlockedIds: ID[]
  /** When each item was unlocked */
  unlockedAt: Record<ID, ISODateString>
}

/** Tracks which items the player has favorited */
export interface CollectionFavorites {
  /** Item IDs marked as favorites */
  favoriteIds: ID[]
}

/** Summary of a player's collection progress */
export interface CollectionProgress {
  /** Total items in the catalog */
  totalItems: number
  /** Number of unlocked items */
  unlockedCount: number
  /** Number of favorited items */
  favoriteCount: number
  /** Overall completion percentage (0–100) */
  completionPercent: number
  /** Breakdown by category */
  byCategory: Record<CollectionCategoryId, { total: number; unlocked: number; favorites: number }>
  /** Breakdown by rarity */
  byRarity: Record<CollectionRarity, { total: number; unlocked: number }>
}

/** Snapshot of the player's collection state */
export interface CollectionState {
  /** All items in the catalog */
  items: CollectionItem[]
  /** Unlock tracking */
  unlocks: CollectionUnlocks
  /** Favorite tracking */
  favorites: CollectionFavorites
  /** Computed progress */
  progress: CollectionProgress
}

// -----------------------------------------------------------------------------
// Events
// -----------------------------------------------------------------------------

/** Event emitted when the collection changes */
export interface CollectionUpdateEvent {
  /** What changed */
  type:
    | 'unlocked'
    | 'locked'
    | 'favorited'
    | 'unfavorited'
    | 'catalog_updated'
    | 'loaded'
    | 'reset'
  /** Item ID affected (if any) */
  itemId?: ID
  /** Timestamp of the change */
  at: ISODateString
}

