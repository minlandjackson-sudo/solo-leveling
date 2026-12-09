/**
 * SOLO LEVELING - Inventory Store
 *
 * Zustand store managing the player's inventory state.
 * Handles item collection, equipping, and organization.
 *
 * TODO: Implement full inventory management features.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ID } from '@/types'
import type { InventoryItem, InventoryState } from '../types'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface InventoryStateData {
  /** All items in the player's inventory */
  items: InventoryItem[]
  /** Whether the inventory is being loaded */
  isLoading: boolean
  /** Whether the store has been initialized */
  hydrated: boolean
}

interface InventoryActions {
  /** Add an item to the inventory */
  addItem: (item: InventoryItem) => void
  /** Remove an item by ID */
  removeItem: (id: ID) => void
  /** Update the quantity of an item */
  updateQuantity: (id: ID, quantity: number) => void
  /** Clear all items */
  clearInventory: () => void
  /** Get the computed inventory state */
  getState: () => InventoryState
  /** Set loading state */
  setLoading: (isLoading: boolean) => void
  /** Mark the store as hydrated */
  setHydrated: (hydrated: boolean) => void
}

export type InventoryStore = InventoryStateData & InventoryActions

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState: InventoryStateData = {
  items: [],
  isLoading: false,
  hydrated: false
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useInventoryStore = create<InventoryStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      addItem: (item) => {
        set((state) => ({
          items: [...state.items, item]
        }))
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id)
        }))
      },

      updateQuantity: (id, quantity) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantity: Math.max(0, quantity) } : i
          )
        }))
      },

      clearInventory: () => {
        set({ items: [] })
      },

      getState: () => {
        const { items } = get()
        const totalEntries = items.length
        const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0)
        return { items, totalEntries, totalQuantity }
      },

      setLoading: (isLoading) => {
        set({ isLoading })
      },

      setHydrated: (hydrated) => {
        set({ hydrated })
      }
    }),
    {
      name: 'solo-leveling-inventory-store',
      partialize: (state) => ({
        items: state.items
      })
    }
  )
)
