/**
 * SOLO LEVELING - Player Inventory Constants
 *
 * Item slot types, rarity tiers, and item category definitions
 * for the future inventory system.
 */

// -----------------------------------------------------------------------------
// Item Slots
// -----------------------------------------------------------------------------

/** Equippable slots available to the player */
export const ITEM_SLOTS = [
  { id: 'head', name: 'Head' },
  { id: 'weapon', name: 'Weapon' },
  { id: 'armor', name: 'Armor' },
  { id: 'accessory', name: 'Accessory' },
  { id: 'relic', name: 'Relic' }
] as const

// -----------------------------------------------------------------------------
// Item Rarities
// -----------------------------------------------------------------------------

/** Rarity tiers for items, aligned with the global achievement rarity scale */
export const ITEM_RARITIES = [
  { id: 'common', name: 'Common', weight: 60 },
  { id: 'uncommon', name: 'Uncommon', weight: 25 },
  { id: 'rare', name: 'Rare', weight: 10 },
  { id: 'epic', name: 'Epic', weight: 4 },
  { id: 'legendary', name: 'Legendary', weight: 0.9 },
  { id: 'mythic', name: 'Mythic', weight: 0.1 }
] as const

// -----------------------------------------------------------------------------
// Item Categories
// -----------------------------------------------------------------------------

/** High-level categories an inventory item can belong to */
export const ITEM_CATEGORIES = [
  { id: 'equipment', name: 'Equipment' },
  { id: 'consumable', name: 'Consumable' },
  { id: 'material', name: 'Material' },
  { id: 'key-item', name: 'Key Item' },
  { id: 'currency', name: 'Currency' }
] as const

