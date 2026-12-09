/**
 * SOLO LEVELING - useCosmetics Hook
 *
 * Composable hook for avatar customization.
 */

import { useCallback } from 'react'
import { useCosmeticStore } from '../store'
import type { CosmeticSlot } from '../types'

export function useCosmetics() {
  const loadout = useCosmeticStore((s) => s.loadout)
  const unlocks = useCosmeticStore((s) => s.unlocks)
  const selectedSlot = useCosmeticStore((s) => s.selectedSlot)
  const isUnlockPanelOpen = useCosmeticStore((s) => s.isUnlockPanelOpen)
  const setSlotItem = useCosmeticStore((s) => s.setSlotItem)
  const resetSlot = useCosmeticStore((s) => s.resetSlot)
  const resetAll = useCosmeticStore((s) => s.resetAll)
  const unlockAsset = useCosmeticStore((s) => s.unlockAsset)
  const selectSlot = useCosmeticStore((s) => s.selectSlot)
  const toggleUnlockPanel = useCosmeticStore((s) => s.toggleUnlockPanel)

  const isUnlocked = useCallback((assetId: string) => {
    return unlocks.unlockedIds.includes(assetId)
  }, [unlocks])

  const getSlotItem = useCallback((slot: CosmeticSlot): string | null => {
    return loadout[slot] ?? null
  }, [loadout])

  return {
    loadout,
    unlocks,
    selectedSlot,
    isUnlockPanelOpen,
    setSlotItem,
    resetSlot,
    resetAll,
    unlockAsset,
    selectSlot,
    toggleUnlockPanel,
    isUnlocked,
    getSlotItem
  }
}
