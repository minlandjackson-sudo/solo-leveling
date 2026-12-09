/**
 * SOLO LEVELING - Collections Store
 *
 * Zustand store managing the Collections System state. Orchestrates
 * the collection catalog, unlock/favorite tracking, progress, and
 * persistence through the `CollectionInventoryService`.
 *
 * This store is the single source of truth for the currently loaded
 * collection inventory in the React tree.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ID } from '@/types'
import type {
  CollectionCategoryId,
  CollectionItem,
  CollectionProgress,
  CollectionRarity,
  CollectionSortKey,
  CollectionStatus,
  CollectionUnlocks,
  CollectionFavorites,
  CollectionUpdateEvent
} from '../types'
import { collectionInventoryService } from '../services'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface CollectionsState {
  /** All catalog items */
  items: CollectionItem[]
  /** Unlock tracking */
  unlocks: CollectionUnlocks
  /** Favorite tracking */
  favorites: CollectionFavorites
  /** Computed progress */
  progress: CollectionProgress
  /** Search query */
  searchQuery: string
  /** Active category filter (null = all) */
  activeCategory: CollectionCategoryId | null
  /** Active rarity filter (null = all) */
  activeRarity: CollectionRarity | null
  /** Active unlock-status filter */
  activeStatus: CollectionStatus
  /** Active sort key */
  sortKey: CollectionSortKey
  /** Whether the inventory is being loaded */
  isLoading: boolean
  /** Error message from the last operation */
  error: string | null
  /** Whether the store has been initialized */
  hydrated: boolean
}

interface CollectionsActions {
  /** Load the inventory from the service (idempotent) */
  loadInventory: () => Promise<void>
  /** Unlock a collection item */
  unlockItem: (id: ID) => Promise<boolean>
  /** Lock a collection item */
  lockItem: (id: ID) => Promise<boolean>
  /** Toggle an item's favorite status */
  toggleFavorite: (id: ID) => Promise<boolean>
  /** Register new items at runtime (future unlock support) */
  registerItems: (items: CollectionItem[]) => void
  /** Reset all unlocks + favorites */
  resetCollection: () => Promise<void>
  /** Set the search query */
  setSearchQuery: (query: string) => void
  /** Set the active category filter */
  setActiveCategory: (category: CollectionCategoryId | null) => void
  /** Set the active rarity filter */
  setActiveRarity: (rarity: CollectionRarity | null) => void
  /** Set the active status filter */
  setActiveStatus: (status: CollectionStatus) => void
  /** Set the sort key */
  setSortKey: (key: CollectionSortKey) => void
  /** Set loading state */
  setLoading: (isLoading: boolean) => void
  /** Set error state */
  setError: (error: string | null) => void
  /** Mark the store as hydrated */
  setHydrated: (hydrated: boolean) => void
  /** Subscribe to collection update events */
  onUpdate: (callback: (event: CollectionUpdateEvent) => void) => () => void
  /** Reset the store to its initial state */
  reset: () => void
}

export type CollectionsStore = CollectionsState & CollectionsActions

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialProgress: CollectionProgress = {
  totalItems: 0,
  unlockedCount: 0,
  favoriteCount: 0,
  completionPercent: 0,
  byCategory: {} as CollectionProgress['byCategory'],
  byRarity: {} as CollectionProgress['byRarity']
}

const initialState: CollectionsState = {
  items: [],
  unlocks: { unlockedIds: [], unlockedAt: {} },
  favorites: { favoriteIds: [] },
  progress: initialProgress,
  searchQuery: '',
  activeCategory: null,
  activeRarity: null,
  activeStatus: 'all',
  sortKey: 'default',
  isLoading: false,
  error: null,
  hydrated: false
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useCollectionsStore = create<CollectionsStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      loadInventory: async () => {
        set({ isLoading: true, error: null })
        try {
          const state = await collectionInventoryService.ensureLoaded()
          set({
            items: state.items,
            unlocks: state.unlocks,
            favorites: state.favorites,
            progress: state.progress,
            isLoading: false,
            hydrated: true
          })
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to load collections'
          set({ error: message, isLoading: false, hydrated: true })
        }
      },

      unlockItem: async (id) => {
        try {
          const result = collectionInventoryService.unlock(id)
          if (result) {
            await collectionInventoryService.persist()
            const state = collectionInventoryService.getState()
            set({
              unlocks: state.unlocks,
              progress: state.progress
            })
          }
          return result
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to unlock item'
          set({ error: message })
          throw error
        }
      },

      lockItem: async (id) => {
        try {
          const result = collectionInventoryService.lock(id)
          if (result) {
            await collectionInventoryService.persist()
            const state = collectionInventoryService.getState()
            set({
              unlocks: state.unlocks,
              progress: state.progress
            })
          }
          return result
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to lock item'
          set({ error: message })
          throw error
        }
      },

      toggleFavorite: async (id) => {
        try {
          const result = collectionInventoryService.toggleFavorite(id)
          await collectionInventoryService.persist()
          const state = collectionInventoryService.getState()
          set({
            favorites: state.favorites,
            progress: state.progress
          })
          return result
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to update favorite'
          set({ error: message })
          throw error
        }
      },

      registerItems: (items) => {
        collectionInventoryService.registerItems(items)
        const state = collectionInventoryService.getState()
        set({
          items: state.items,
          progress: state.progress
        })
      },

      resetCollection: async () => {
        set({ isLoading: true, error: null })
        try {
          const state = await collectionInventoryService.reset()
          set({
            items: state.items,
            unlocks: state.unlocks,
            favorites: state.favorites,
            progress: state.progress,
            isLoading: false
          })
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to reset collection'
          set({ error: message, isLoading: false })
          throw error
        }
      },

      setSearchQuery: (query) => {
        set({ searchQuery: query })
      },

      setActiveCategory: (category) => {
        set({ activeCategory: category })
      },

      setActiveRarity: (rarity) => {
        set({ activeRarity: rarity })
      },

      setActiveStatus: (status) => {
        set({ activeStatus: status })
      },

      setSortKey: (key) => {
        set({ sortKey: key })
      },

      setLoading: (isLoading) => {
        set({ isLoading })
      },

      setError: (error) => {
        set({ error })
      },

      setHydrated: (hydrated) => {
        set({ hydrated })
      },

      onUpdate: (callback) => {
        return collectionInventoryService.onUpdate(callback)
      },

      reset: () => {
        set({ ...initialState })
      }
    }),
    {
      name: 'solo-leveling-collections-store',
      partialize: (state) => ({
        // Persist UI preferences only — authoritative unlock/favorite
        // state lives in the service's file-backed JSON.
        searchQuery: state.searchQuery,
        activeCategory: state.activeCategory,
        activeRarity: state.activeRarity,
        activeStatus: state.activeStatus,
        sortKey: state.sortKey
      }),
      onRehydrateStorage: () => {
        return (state) => {
          if (!state) return
          // After localStorage rehydration, ensure the file-backed
          // inventory is loaded (service already holds catalog).
          const store = state as unknown as Partial<CollectionsState>
          if (!store.hydrated) {
            useCollectionsStore.getState().loadInventory().catch(console.error)
          }
        }
      }
    }
  )
)

