/**
 * SOLO LEVELING - Sidebar Store
 *
 * Zustand store for managing sidebar state including:
 * - Collapsed/expanded state
 * - Active navigation item
 * - Search query
 * - Favorites
 * - Recently opened items
 * - Expanded/collapsed nested groups
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SidebarConfig } from '../types/sidebar'
import { DEFAULT_SIDEBAR_CONFIG } from '../types/sidebar'

interface SidebarState {
  /** Whether the sidebar is collapsed */
  collapsed: boolean
  /** ID of the currently active navigation item */
  activeItemId: string | null
  /** Current search query in the sidebar search */
  searchQuery: string
  /** Set of favorite item IDs */
  favoriteIds: Set<string>
  /** Ordered list of recently opened item IDs (most recent first) */
  recentItemIds: string[]
  /** Map of group IDs to their expanded/collapsed state */
  expandedGroups: Record<string, boolean>
  /** Sidebar configuration */
  config: SidebarConfig
}

interface SidebarActions {
  /** Toggle sidebar collapsed state */
  toggleCollapsed: () => void
  /** Set sidebar collapsed state */
  setCollapsed: (collapsed: boolean) => void
  /** Set the active navigation item */
  setActiveItem: (id: string | null) => void
  /** Set the search query */
  setSearchQuery: (query: string) => void
  /** Toggle a favorite item */
  toggleFavorite: (id: string) => void
  /** Add an item to recent items */
  addRecentItem: (id: string) => void
  /** Remove an item from recent items */
  removeRecentItem: (id: string) => void
  /** Clear all recent items */
  clearRecentItems: () => void
  /** Toggle a nested group's expanded state */
  toggleGroup: (id: string) => void
  /** Set a group's expanded state */
  setGroupExpanded: (id: string, expanded: boolean) => void
  /** Update sidebar configuration */
  updateConfig: (config: Partial<SidebarConfig>) => void
  /** Check if an item is a favorite */
  isFavorite: (id: string) => boolean
  /** Reset the sidebar to default state */
  reset: () => void
}

type SidebarStore = SidebarState & SidebarActions

const initialState: SidebarState = {
  collapsed: DEFAULT_SIDEBAR_CONFIG.defaultCollapsed ?? false,
  activeItemId: null,
  searchQuery: '',
  favoriteIds: new Set<string>(),
  recentItemIds: [],
  expandedGroups: {},
  config: DEFAULT_SIDEBAR_CONFIG
}

export const useSidebarStore = create<SidebarStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      toggleCollapsed: () => {
        set((state) => ({ collapsed: !state.collapsed }))
      },

      setCollapsed: (collapsed: boolean) => {
        set({ collapsed })
      },

      setActiveItem: (id: string | null) => {
        set({ activeItemId: id })
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query })
      },

      toggleFavorite: (id: string) => {
        set((state) => {
          const newFavorites = new Set(state.favoriteIds)
          if (newFavorites.has(id)) {
            newFavorites.delete(id)
          } else {
            newFavorites.add(id)
          }
          return { favoriteIds: newFavorites }
        })
      },

      addRecentItem: (id: string) => {
        set((state) => {
          const maxItems = state.config.maxRecentItems ?? 5
          const filtered = state.recentItemIds.filter((itemId) => itemId !== id)
          const updated = [id, ...filtered].slice(0, maxItems)
          return { recentItemIds: updated }
        })
      },

      removeRecentItem: (id: string) => {
        set((state) => ({
          recentItemIds: state.recentItemIds.filter((itemId) => itemId !== id)
        }))
      },

      clearRecentItems: () => {
        set({ recentItemIds: [] })
      },

      toggleGroup: (id: string) => {
        set((state) => ({
          expandedGroups: {
            ...state.expandedGroups,
            [id]: !state.expandedGroups[id]
          }
        }))
      },

      setGroupExpanded: (id: string, expanded: boolean) => {
        set((state) => ({
          expandedGroups: {
            ...state.expandedGroups,
            [id]: expanded
          }
        }))
      },

      updateConfig: (config: Partial<SidebarConfig>) => {
        set((state) => ({
          config: { ...state.config, ...config }
        }))
      },

      isFavorite: (id: string) => {
        return get().favoriteIds.has(id)
      },

      reset: () => {
        set(initialState)
      }
    }),
    {
      name: 'solo-leveling-sidebar',
      partialize: (state) => ({
        collapsed: state.collapsed,
        favoriteIds: Array.from(state.favoriteIds),
        recentItemIds: state.recentItemIds,
        expandedGroups: state.expandedGroups
      }),
      merge: (persisted, current) => {
        const persistedData = persisted as Partial<SidebarState> & {
          favoriteIds?: string[]
        }
        return {
          ...current,
          ...persistedData,
          favoriteIds: persistedData.favoriteIds
            ? new Set(persistedData.favoriteIds)
            : current.favoriteIds
        }
      }
    }
  )
)