/**
 * SOLO LEVELING - Cosmetic Types
 *
 * Types for the avatar customization and cosmetic asset system.
 * Designed to support future unlockable cosmetics without hardcoding.
 */

import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Slot Definitions
// -----------------------------------------------------------------------------

/** Avatar customization slots */
export type CosmeticSlot =
  | 'portrait'
  | 'background'
  | 'frame'
  | 'accessory'
  | 'pet'
  | 'weapon'
  | 'mount'
  | 'title'

/** Rarity tiers for cosmetics */
export type CosmeticRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

// -----------------------------------------------------------------------------
// Asset Definitions
// -----------------------------------------------------------------------------

/** A single cosmetic asset available in the catalog */
export interface CosmeticAsset {
  /** Unique asset identifier */
  id: ID
  /** Slot this asset belongs to */
  slot: CosmeticSlot
  /** Display name */
  name: string
  /** Short description */
  description: string
  /** Rarity tier */
  rarity: CosmeticRarity
  /** Asset type (image, color, overlay, etc.) */
  assetType: 'image' | 'color' | 'gradient' | 'overlay' | 'badge'
  /** URL or value for the asset */
  value: string | null
  /** Thumbnail URL for browsing */
  thumbnailUrl: string | null
  /** Tags for filtering/grouping */
  tags: string[]
  /** Whether this asset is unlocked by default */
  defaultUnlocked: boolean
  /** When the asset was added to the catalog */
  createdAt: ISODateString
}

/** A player's selected cosmetic loadout */
export interface AvatarLoadout {
  /** Portrait/base character image */
  portrait: string | null
  /** Background image or gradient */
  background: string | null
  /** Frame/border style */
  frame: string | null
  /** Accessory overlay (hat, glasses, etc.) */
  accessory: string | null
  /** Pet companion */
  pet: string | null
  /** Weapon overlay */
  weapon: string | null
  /** Mount/vehicle */
  mount: string | null
  /** Title display text */
  title: string | null
}

// -----------------------------------------------------------------------------
// Unlock & Progress
// -----------------------------------------------------------------------------

/** Tracks which cosmetics a player has unlocked */
export interface CosmeticUnlocks {
  /** Asset IDs that are unlocked */
  unlockedIds: ID[]
  /** When each asset was unlocked */
  unlockedAt: Record<ID, ISODateString>
}

/** Summary of a player's cosmetic collection */
export interface CosmeticProgress {
  /** Total assets in catalog */
  totalAssets: number
  /** Number of unlocked assets */
  unlockedCount: number
  /** Breakdown by slot */
  bySlot: Record<CosmeticSlot, { total: number; unlocked: number }>
  /** Breakdown by rarity */
  byRarity: Record<CosmeticRarity, { total: number; unlocked: number }>
}

// -----------------------------------------------------------------------------
// Events
// -----------------------------------------------------------------------------

/** Event emitted when cosmetics change */
export interface CosmeticUpdateEvent {
  /** What changed */
  type: 'loadout_changed' | 'asset_unlocked' | 'asset_locked' | 'catalog_updated'
  /** Slot affected (for loadout changes) */
  slot?: CosmeticSlot
  /** Asset ID affected */
  assetId?: ID
  /** Timestamp */
  at: ISODateString
}

// -----------------------------------------------------------------------------
// Defaults
// -----------------------------------------------------------------------------

/** Default empty avatar loadout */
export const DEFAULT_AVATAR_LOADOUT: AvatarLoadout = {
  portrait: null,
  background: null,
  frame: null,
  accessory: null,
  pet: null,
  weapon: null,
  mount: null,
  title: null
}
