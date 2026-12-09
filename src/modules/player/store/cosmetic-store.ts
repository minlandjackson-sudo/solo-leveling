/**
 * SOLO LEVELING - Cosmetic Store
 *
 * Zustand store for avatar customization state.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AvatarLoadout, CosmeticUnlocks, CosmeticSlot } from '../types'
import { cosmeticService } from '../services'
import { DEFAULT_AVATAR_LOADOUT } from '../types'

interface CosmeticState {
  loadout: AvatarLoadout
  unlocks: CosmeticUnlocks
  selectedSlot: CosmeticSlot | null
  isUnlockPanelOpen: boolean
}

interface CosmeticActions {
  setSlotItem: (slot: CosmeticSlot, assetId: string | null) => void
  resetSlot: (slot: CosmeticSlot) => void
  resetAll: () => void
  unlockAsset: (assetId: string) => void
  selectSlot: (slot: CosmeticSlot | null) => void
  toggleUnlockPanel: () => void
}

export type CosmeticStore = CosmeticState & CosmeticActions

export const useCosmeticStore = create<CosmeticStore>()(
  persist(
    (set, _get) => ({
      loadout: { ...DEFAULT_AVATAR_LOADOUT },
      unlocks: { unlockedIds: [], unlockedAt: {} },
      selectedSlot: null,
      isUnlockPanelOpen: false,

      setSlotItem: (slot, assetId) => {
        cosmeticService.setLoadout({ [slot]: assetId })
        set((state) => ({
          loadout: { ...state.loadout, [slot]: assetId }
        }))
      },

      resetSlot: (slot) => {
        cosmeticService.setLoadout({ [slot]: null })
        set((state) => ({
          loadout: { ...state.loadout, [slot]: null }
        }))
      },

      resetAll: () => {
        cosmeticService.setLoadout(DEFAULT_AVATAR_LOADOUT)
        set({ loadout: { ...DEFAULT_AVATAR_LOADOUT } })
      },

      unlockAsset: (assetId) => {
        cosmeticService.unlock(assetId)
        set((state) => ({
          unlocks: {
            unlockedIds: [...state.unlocks.unlockedIds, assetId],
            unlockedAt: { ...state.unlocks.unlockedAt, [assetId]: new Date().toISOString() }
          }
        }))
      },

      selectSlot: (slot) => set({ selectedSlot: slot }),
      toggleUnlockPanel: () => set((state) => ({ isUnlockPanelOpen: !state.isUnlockPanelOpen }))
    }),
    {
      name: 'solo-leveling-cosmetics',
      partialize: (state) => ({
        loadout: state.loadout,
        unlocks: state.unlocks
      })
    }
  )
)
