/**
 * SOLO LEVELING - Collections Module Constants
 *
 * Static metadata for the 9 collection categories: id, name, description,
 * Lucide icon name, accent color, and order. Also exports rarity tiers
 * and lookup maps for quick access.
 */

import type { CollectionCategoryId, CollectionCategory, CollectionRarityInfo } from '../types'

// -----------------------------------------------------------------------------
// Categories
// -----------------------------------------------------------------------------

/** Ordered metadata for every collection category */
export const COLLECTION_CATEGORIES: CollectionCategory[] = [
  {
    id: 'badges',
    name: 'Badges',
    description: 'Symbols of your greatest feats and milestones.',
    icon: 'BadgeCheck',
    color: '45 93% 47%',
    order: 1
  },
  {
    id: 'titles',
    name: 'Titles',
    description: 'Honorifics that announce who you are.',
    icon: 'Award',
    color: '262 83% 58%',
    order: 2
  },
  {
    id: 'frames',
    name: 'Frames',
    description: 'Ornate borders to display around your portrait.',
    icon: 'Square',
    color: '199 89% 48%',
    order: 3
  },
  {
    id: 'themes',
    name: 'Themes',
    description: 'Visual skins that reshape the application.',
    icon: 'Palette',
    color: '330 81% 60%',
    order: 4
  },
  {
    id: 'weapons',
    name: 'Weapons',
    description: 'Arsenal pieces wielded by a true Hunter.',
    icon: 'Swords',
    color: '0 84% 60%',
    order: 5
  },
  {
    id: 'pets',
    name: 'Pets',
    description: 'Loyal companions that follow you into battle.',
    icon: 'Heart',
    color: '142 71% 45%',
    order: 6
  },
  {
    id: 'music',
    name: 'Music',
    description: 'Soundtracks that set the tone of your journey.',
    icon: 'Music',
    color: '25 95% 53%',
    order: 7
  },
  {
    id: 'wallpapers',
    name: 'Wallpapers',
    description: 'Stunning backdrops for your lair.',
    icon: 'Image',
    color: '270 95% 60%',
    order: 8
  },
  {
    id: 'icons',
    name: 'Icons',
    description: 'Distinct avatars to represent your Hunter.',
    icon: 'User',
    color: '190 95% 50%',
    order: 9
  }
] as const

/** Lookup map for quick category access */
export const COLLECTION_CATEGORY_MAP: Record<CollectionCategoryId, CollectionCategory> =
  COLLECTION_CATEGORIES.reduce(
    (acc, category) => {
      acc[category.id] = category
      return acc
    },
    {} as Record<CollectionCategoryId, CollectionCategory>
  )

/** Returns the display name for a category id */
export function getCollectionCategoryName(id: CollectionCategoryId): string {
  return COLLECTION_CATEGORY_MAP[id]?.name ?? id
}

/** Returns the Lucide icon name for a category id */
export function getCollectionCategoryIcon(id: CollectionCategoryId): string {
  return COLLECTION_CATEGORY_MAP[id]?.icon ?? 'Gem'
}

// -----------------------------------------------------------------------------
// Rarities
// -----------------------------------------------------------------------------

/** Rarity tiers for collectibles (order: common → mythic) */
export const COLLECTION_RARITIES: CollectionRarityInfo[] = [
  { id: 'common', name: 'Common', order: 1, color: '0 0% 70%' },
  { id: 'uncommon', name: 'Uncommon', order: 2, color: '142 71% 45%' },
  { id: 'rare', name: 'Rare', order: 3, color: '199 89% 48%' },
  { id: 'epic', name: 'Epic', order: 4, color: '262 83% 58%' },
  { id: 'legendary', name: 'Legendary', order: 5, color: '45 93% 47%' },
  { id: 'mythic', name: 'Mythic', order: 6, color: '270 95% 60%' }
] as const

/** Lookup map for rarity metadata */
export const COLLECTION_RARITY_MAP: Record<CollectionRarityInfo['id'], CollectionRarityInfo> =
  COLLECTION_RARITIES.reduce(
    (acc, rarity) => {
      acc[rarity.id] = rarity
      return acc
    },
    {} as Record<CollectionRarityInfo['id'], CollectionRarityInfo>
  )

// -----------------------------------------------------------------------------
// Status Labels
// -----------------------------------------------------------------------------

/** Display labels for unlock-status filters */
export const COLLECTION_STATUS_LABELS: Record<string, string> = {
  all: 'All',
  unlocked: 'Unlocked',
  locked: 'Locked',
  favorites: 'Favorites'
}

// -----------------------------------------------------------------------------
// Sort Labels
// -----------------------------------------------------------------------------

/** Display labels for sort keys */
export const COLLECTION_SORT_LABELS: Record<string, string> = {
  default: 'Default',
  name: 'Name (A–Z)',
  rarity: 'Rarity',
  acquired: 'Recently Acquired'
}

