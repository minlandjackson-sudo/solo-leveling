/**
 * SOLO LEVELING - Cosmetic Service
 *
 * Manages avatar loadout and cosmetic unlocks.
 * Persists via the same storage bridge as the player profile.
 */

import type {
  AvatarLoadout,
  CosmeticUnlocks,
  CosmeticAsset,
  CosmeticUpdateEvent,
  CosmeticProgress,
  CosmeticSlot
} from '../types'
import { DEFAULT_AVATAR_LOADOUT } from '../types'
import { cosmeticAssetRegistry } from '../constants/cosmetics'

export class CosmeticService {
  private listeners = new Set<(event: CosmeticUpdateEvent) => void>()
  private currentLoadout: AvatarLoadout = { ...DEFAULT_AVATAR_LOADOUT }
  private currentUnlocks: CosmeticUnlocks = { unlockedIds: [], unlockedAt: {} }

  getLoadout(): AvatarLoadout {
    return { ...this.currentLoadout }
  }

  getUnlocks(): CosmeticUnlocks {
    return { ...this.currentUnlocks, unlockedIds: [...this.currentUnlocks.unlockedIds], unlockedAt: { ...this.currentUnlocks.unlockedAt } }
  }

  isUnlocked(assetId: string): boolean {
    return this.currentUnlocks.unlockedIds.includes(assetId)
  }

  unlock(assetId: string): void {
    if (!this.isUnlocked(assetId)) {
      this.currentUnlocks.unlockedIds.push(assetId)
      this.currentUnlocks.unlockedAt[assetId] = new Date().toISOString()
      this.emit({ type: 'asset_unlocked', assetId, at: new Date().toISOString() })
    }
  }

  lock(assetId: string): void {
    const idx = this.currentUnlocks.unlockedIds.indexOf(assetId)
    if (idx >= 0) {
      this.currentUnlocks.unlockedIds.splice(idx, 1)
      delete this.currentUnlocks.unlockedAt[assetId]
      this.emit({ type: 'asset_locked', assetId, at: new Date().toISOString() })
    }
  }

  setLoadout(loadout: Partial<AvatarLoadout>): AvatarLoadout {
    this.currentLoadout = { ...this.currentLoadout, ...loadout }
    this.emit({ type: 'loadout_changed', at: new Date().toISOString() })
    return this.getLoadout()
  }

  getAsset(id: string): CosmeticAsset | undefined {
    return cosmeticAssetRegistry.getById(id)
  }

  getAssetsBySlot(slot: CosmeticSlot): CosmeticAsset[] {
    return cosmeticAssetRegistry.getBySlot(slot)
  }

  getAllAssets(): CosmeticAsset[] {
    return cosmeticAssetRegistry.getAll()
  }

  getProgress(): CosmeticProgress {
    const all = this.getAllAssets()
    const unlocked = all.filter((a) => this.isUnlocked(a.id))
    const bySlot: Record<string, { total: number; unlocked: number }> = {}
    const byRarity: Record<string, { total: number; unlocked: number }> = {}
    for (const asset of all) {
      bySlot[asset.slot] = bySlot[asset.slot] ?? { total: 0, unlocked: 0 }
      bySlot[asset.slot].total++
      if (this.isUnlocked(asset.id)) bySlot[asset.slot].unlocked++
      byRarity[asset.rarity] = byRarity[asset.rarity] ?? { total: 0, unlocked: 0 }
      byRarity[asset.rarity].total++
      if (this.isUnlocked(asset.id)) byRarity[asset.rarity].unlocked++
    }
    return {
      totalAssets: all.length,
      unlockedCount: unlocked.length,
      bySlot: bySlot as CosmeticProgress['bySlot'],
      byRarity: byRarity as CosmeticProgress['byRarity']
    }
  }

  hydrateFromProfile(
    profile: { avatarLoadout?: Partial<AvatarLoadout>; cosmeticUnlocks?: Partial<CosmeticUnlocks> } | null
  ): void {
    if (profile?.avatarLoadout) {
      this.currentLoadout = { ...DEFAULT_AVATAR_LOADOUT, ...profile.avatarLoadout }
    }
    if (profile?.cosmeticUnlocks) {
      this.currentUnlocks = {
        unlockedIds: profile.cosmeticUnlocks.unlockedIds ?? [],
        unlockedAt: profile.cosmeticUnlocks.unlockedAt ?? {}
      }
    }
  }

  toProfilePayload(): { avatarLoadout: AvatarLoadout; cosmeticUnlocks: CosmeticUnlocks } {
    return {
      avatarLoadout: this.getLoadout(),
      cosmeticUnlocks: this.getUnlocks()
    }
  }

  onUpdate(callback: (event: CosmeticUpdateEvent) => void): () => void {
    this.listeners.add(callback)
    return () => { this.listeners.delete(callback) }
  }

  private emit(event: CosmeticUpdateEvent): void {
    this.listeners.forEach((listener) => {
      try { listener(event) } catch (e) { console.error('[CosmeticService] listener error:', e) }
    })
  }
}

export const cosmeticService = new CosmeticService()
