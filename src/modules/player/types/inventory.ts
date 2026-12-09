/**
 * SOLO LEVELING - Player Inventory Types
 *
 * Inventory item, slot, and rarity types
 * for the future inventory system.
 */

import type { ID, ISODateString } from '@/types'
import type { AchievementRarity } from '@/types'

// -----------------------------------------------------------------------------
// Item Slots
// -----------------------------------------------------------------------------

/** Equippable item slot */
export interface ItemSlot {
  /** Unique slot identifier (e.g. 'weapon') */
  id: ID
  /** Display name of the slot */
  name: string
}

// -----------------------------------------------------------------------------
// Inventory Item
// -----------------------------------------------------------------------------

/** A single item in the player inventory */
export interface InventoryItem {
  /** Unique item identifier */
  id: ID
  /** Display name of the item */
  name: string
  /** Item slot this item occupies */
  slot: ItemSlot
  /** Rarity tier of the item */
  rarity: AchievementRarity
  /** Optional icon reference */
  icon?: string
  /** Stack size (1 for non-stackable items) */
  quantity: number
  /** Optional description */
  description?: string
  /** Arbitrary item metadata */
  metadata?: Record<string, unknown>
  /** When the item was acquired */
  acquiredAt: ISODateString
}

// -----------------------------------------------------------------------------
// Inventory State
// -----------------------------------------------------------------------------

/** Snapshot of the player inventory */
export interface InventoryState {
  /** All items owned by the player */
  items: InventoryItem[]
  /** Total number of distinct item entries */
  totalEntries: number
  /** Total number of individual items */
  totalQuantity: number
}

