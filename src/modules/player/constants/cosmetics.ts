/**
 * SOLO LEVELING - Cosmetic Asset Catalog
 *
 * Data-driven registry of all available cosmetic assets.
 * New assets can be added here without touching UI code.
 * The catalog is designed to be replaceable/loadable from external
 * sources (JSON files, DLC packs, etc.) in the future.
 *
 * Architecture:
 * - Each asset has a unique ID, slot, rarity, and asset data
 * - Built-in defaults are defined below
 * - Additional assets can be registered at runtime via the asset registry
 */

import type { CosmeticAsset, CosmeticSlot, CosmeticRarity } from '../types'

// -----------------------------------------------------------------------------
// Asset Registry
// -----------------------------------------------------------------------------

const BUILTIN_ASSETS: CosmeticAsset[] = [
  // Portraits
  {
    id: 'portrait-default',
    slot: 'portrait',
    name: 'Default Hunter',
    description: 'Standard hunter portrait',
    rarity: 'common',
    assetType: 'image',
    value: null,
    thumbnailUrl: null,
    tags: ['default', 'starter'],
    defaultUnlocked: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'portrait-shadow-monarch',
    slot: 'portrait',
    name: 'Shadow Monarch',
    description: 'Jin-Woo\'s iconic shadow monarch form',
    rarity: 'legendary',
    assetType: 'image',
    value: null,
    thumbnailUrl: null,
    tags: ['shadow', 'monarch', 'legendary'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'portrait-awakened',
    slot: 'portrait',
    name: 'Awakened',
    description: 'Awakened hunter aura portrait',
    rarity: 'epic',
    assetType: 'image',
    value: null,
    thumbnailUrl: null,
    tags: ['awakened', 'aura'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // Backgrounds
  {
    id: 'bg-default',
    slot: 'background',
    name: 'Default Void',
    description: 'Dark void background',
    rarity: 'common',
    assetType: 'color',
    value: '#0a0a0f',
    thumbnailUrl: null,
    tags: ['default', 'dark'],
    defaultUnlocked: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'bg-shadow',
    slot: 'background',
    name: 'Shadow Realm',
    description: 'Shadow monarch realm gradient',
    rarity: 'rare',
    assetType: 'gradient',
    value: 'linear-gradient(135deg, #1a0a2e 0%, #0f0f1a 100%)',
    thumbnailUrl: null,
    tags: ['shadow', 'purple'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'bg-arena',
    slot: 'background',
    name: 'Double Dungeon',
    description: 'Red alert dungeon background',
    rarity: 'epic',
    assetType: 'gradient',
    value: 'linear-gradient(135deg, #2a0a0a 0%, #1a0a0a 100%)',
    thumbnailUrl: null,
    tags: ['dungeon', 'red', 'danger'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // Frames
  {
    id: 'frame-none',
    slot: 'frame',
    name: 'No Frame',
    description: 'No frame',
    rarity: 'common',
    assetType: 'overlay',
    value: null,
    thumbnailUrl: null,
    tags: ['default', 'none'],
    defaultUnlocked: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'frame-gold',
    slot: 'frame',
    name: 'Golden Frame',
    description: 'Legendary golden ornate frame',
    rarity: 'legendary',
    assetType: 'overlay',
    value: 'gold',
    thumbnailUrl: null,
    tags: ['gold', 'luxury', 'legendary'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'frame-shadow',
    slot: 'frame',
    name: 'Shadow Frame',
    description: 'Dark shadow energy frame',
    rarity: 'rare',
    assetType: 'overlay',
    value: 'shadow',
    thumbnailUrl: null,
    tags: ['shadow', 'dark'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // Accessories
  {
    id: 'acc-none',
    slot: 'accessory',
    name: 'No Accessory',
    description: 'No accessory',
    rarity: 'common',
    assetType: 'overlay',
    value: null,
    thumbnailUrl: null,
    tags: ['default', 'none'],
    defaultUnlocked: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'acc-glasses',
    slot: 'accessory',
    name: 'Hunter Glasses',
    description: 'Cool hunter sunglasses',
    rarity: 'uncommon',
    assetType: 'overlay',
    value: 'glasses',
    thumbnailUrl: null,
    tags: ['glasses', 'cool'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'acc-crown',
    slot: 'accessory',
    name: 'Shadow Crown',
    description: 'Crown of the Shadow Monarch',
    rarity: 'legendary',
    assetType: 'overlay',
    value: 'crown',
    thumbnailUrl: null,
    tags: ['crown', 'monarch', 'legendary'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // Pets
  {
    id: 'pet-none',
    slot: 'pet',
    name: 'No Pet',
    description: 'No companion',
    rarity: 'common',
    assetType: 'overlay',
    value: null,
    thumbnailUrl: null,
    tags: ['default', 'none'],
    defaultUnlocked: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'pet-shadow-wolf',
    slot: 'pet',
    name: 'Shadow Wolf',
    description: 'Loyal shadow wolf companion',
    rarity: 'rare',
    assetType: 'overlay',
    value: 'shadow-wolf',
    thumbnailUrl: null,
    tags: ['wolf', 'shadow', 'beast'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'pet-dragon',
    slot: 'pet',
    name: 'Shadow Dragon',
    description: 'Mighty shadow dragon familiar',
    rarity: 'legendary',
    assetType: 'overlay',
    value: 'shadow-dragon',
    thumbnailUrl: null,
    tags: ['dragon', 'shadow', 'legendary'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // Weapons
  {
    id: 'weapon-none',
    slot: 'weapon',
    name: 'No Weapon',
    description: 'No weapon displayed',
    rarity: 'common',
    assetType: 'overlay',
    value: null,
    thumbnailUrl: null,
    tags: ['default', 'none'],
    defaultUnlocked: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'weapon-dagger',
    slot: 'weapon',
    name: 'Hunter Dagger',
    description: 'Standard hunter combat dagger',
    rarity: 'uncommon',
    assetType: 'overlay',
    value: 'dagger',
    thumbnailUrl: null,
    tags: ['dagger', 'melee'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'weapon-katana',
    slot: 'weapon',
    name: 'Shadow Katana',
    description: 'Jin-Woo\'s signature shadow-extended katana',
    rarity: 'epic',
    assetType: 'overlay',
    value: 'katana',
    thumbnailUrl: null,
    tags: ['katana', 'sword', 'shadow'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // Mounts
  {
    id: 'mount-none',
    slot: 'mount',
    name: 'No Mount',
    description: 'No mount',
    rarity: 'common',
    assetType: 'overlay',
    value: null,
    thumbnailUrl: null,
    tags: ['default', 'none'],
    defaultUnlocked: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'mount-shadow-steed',
    slot: 'mount',
    name: 'Shadow Steed',
    description: 'Mounted shadow horse',
    rarity: 'rare',
    assetType: 'overlay',
    value: 'shadow-steed',
    thumbnailUrl: null,
    tags: ['horse', 'shadow', 'mount'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },

  // Titles
  {
    id: 'title-none',
    slot: 'title',
    name: 'No Title',
    description: 'No title displayed',
    rarity: 'common',
    assetType: 'badge',
    value: null,
    thumbnailUrl: null,
    tags: ['default', 'none'],
    defaultUnlocked: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'title-shadow-monarch',
    slot: 'title',
    name: 'Shadow Monarch',
    description: 'Title: Shadow Monarch',
    rarity: 'legendary',
    assetType: 'badge',
    value: 'Shadow Monarch',
    thumbnailUrl: null,
    tags: ['shadow', 'monarch', 'legendary'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'title-nightmare',
    slot: 'title',
    name: 'Nightmare',
    description: 'Title: Nightmare',
    rarity: 'epic',
    assetType: 'badge',
    value: 'Nightmare',
    thumbnailUrl: null,
    tags: ['nightmare', 'fear'],
    defaultUnlocked: false,
    createdAt: '2024-01-01T00:00:00Z'
  }
]

// -----------------------------------------------------------------------------
// Runtime Registry
// -----------------------------------------------------------------------------

class CosmeticAssetRegistry {
  private assets: Map<string, CosmeticAsset> = new Map()
  private bySlot: Map<CosmeticSlot, CosmeticAsset[]> = new Map()

  constructor() {
    this.registerBuiltins()
  }

  private registerBuiltins(): void {
    for (const asset of BUILTIN_ASSETS) {
      this.register(asset)
    }
  }

  /** Register a new cosmetic asset */
  register(asset: CosmeticAsset): void {
    this.assets.set(asset.id, asset)
    const slotAssets = this.bySlot.get(asset.slot) ?? []
    slotAssets.push(asset)
    this.bySlot.set(asset.slot, slotAssets)
  }

  /** Get an asset by ID */
  getById(id: string): CosmeticAsset | undefined {
    return this.assets.get(id)
  }

  /** Get all assets for a slot */
  getBySlot(slot: CosmeticSlot): CosmeticAsset[] {
    return this.bySlot.get(slot) ?? []
  }

  /** Get all assets */
  getAll(): CosmeticAsset[] {
    return Array.from(this.assets.values())
  }

  /** Get assets by rarity */
  getByRarity(rarity: CosmeticRarity): CosmeticAsset[] {
    return this.getAll().filter((a) => a.rarity === rarity)
  }

  /** Get unlocked assets only */
  getUnlocked(unlockedIds: Set<string>): CosmeticAsset[] {
    return this.getAll().filter((a) => unlockedIds.has(a.id))
  }

  /** Get locked assets (not yet unlocked) */
  getLocked(unlockedIds: Set<string>): CosmeticAsset[] {
    return this.getAll().filter((a) => !unlockedIds.has(a.id))
  }

  /** Search assets by query */
  search(query: string, slot?: CosmeticSlot): CosmeticAsset[] {
    const q = query.toLowerCase().trim()
    let results = this.getAll()
    if (slot) {
      results = results.filter((a) => a.slot === slot)
    }
    if (!q) return results
    return results.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.tags.some((t) => t.includes(q))
    )
  }

  /** Get all available slots */
  getSlots(): CosmeticSlot[] {
    return Array.from(this.bySlot.keys())
  }

  /** Get slot display metadata */
  getSlotMeta(slot: CosmeticSlot): { label: string; icon: string } {
    const meta: Record<CosmeticSlot, { label: string; icon: string }> = {
      portrait: { label: 'Portrait', icon: 'User' },
      background: { label: 'Background', icon: 'Image' },
      frame: { label: 'Frame', icon: 'Square' },
      accessory: { label: 'Accessory', icon: 'Shirt' },
      pet: { label: 'Pet', icon: 'Heart' },
      weapon: { label: 'Weapon', icon: 'Swords' },
      mount: { label: 'Mount', icon: 'Zap' },
      title: { label: 'Title', icon: 'Award' }
    }
    return meta[slot]
  }
}

/** Global cosmetic asset registry singleton */
export const cosmeticAssetRegistry = new CosmeticAssetRegistry()

export type { CosmeticAsset, CosmeticSlot, CosmeticRarity } from '../types'
