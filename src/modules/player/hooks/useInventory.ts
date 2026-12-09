/**
 * SOLO LEVELING - useInventory Hook
 *
 * Composable hook that exposes inventory state and actions
 * from the inventory store.
 *
 * @example
 * ```tsx
 * const { items, addItem, removeItem, inventoryState } = useInventory()
 * ```
 */

import { useCallback } from 'react'
import { useInventoryStore } from '../store'
import type { InventoryItem, InventoryState } from '../types'
import type { ID } from '@/types'

export function useInventory() {
  const items = useInventoryStore((s) => s.items)
  const isLoading = useInventoryStore((s) => s.isLoading)

  const addItem = useInventoryStore((s) => s.addItem)
  const removeItem = useInventoryStore((s) => s.removeItem)
  const updateQuantity = useInventoryStore((s) => s.updateQuantity)
  const clearInventory = useInventoryStore((s) => s.clearInventory)
  const getState = useInventoryStore((s) => s.getState)

  const addItemToInventory = useCallback(
    (item: InventoryItem) => {
      addItem(item)
    },
    [addItem]
  )

  const removeItemFromInventory = useCallback(
    (id: ID) => {
      removeItem(id)
    },
    [removeItem]
  )

  const inventoryState: InventoryState = getState()

  return {
    items,
    isLoading,
    inventoryState,
    addItem: addItemToInventory,
    removeItem: removeItemFromInventory,
    updateQuantity,
    clearInventory,
    getState
  }
}
