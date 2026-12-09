/**
 * SOLO LEVELING - Timeline Store
 *
 * Zustand store for the timeline module.
 * Holds filter state, paginated entries, loading state, and search query.
 * Persists filter preferences and cached entries to localStorage.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TimelineFilter, TimelineEvent, TimelineEventType } from '../types'
import { timelineManager } from '../services'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface TimelineState {
  /** Current filter applied to queries */
  filter: TimelineFilter
  /** Current search query */
  searchQuery: string
  /** Loaded timeline events */
  entries: TimelineEvent[]
  /** Current pagination offset */
  offset: number
  /** Whether more events are available */
  hasMore: boolean
  /** Total event count */
  total: number
  /** Whether a query is in progress */
  loading: boolean
  /** Whether the store has been hydrated */
  hydrated: boolean
}

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

interface TimelineActions {
  /** Sets the search query and resets pagination */
  setSearchQuery: (query: string) => void
  /** Updates the filter and resets pagination */
  setFilter: (filter: Partial<TimelineFilter>) => void
  /** Sets specific event type filters */
  setTypeFilter: (types: TimelineEventType[]) => void
  /** Sets date range filter */
  setDateRange: (startDate?: string, endDate?: string) => void
  /** Sets source filter */
  setSourceFilter: (sources: string[]) => void
  /** Resets all filters and pagination */
  resetFilters: () => void
  /** Loads the first page of events */
  loadInitial: () => void
  /** Loads the next page for infinite scroll */
  loadMore: () => void
  /** Clears all cached data */
  clear: () => void
}

export type TimelineStore = TimelineState & TimelineActions

// -----------------------------------------------------------------------------
// Defaults
// -----------------------------------------------------------------------------

const DEFAULT_FILTER: TimelineFilter = {
  limit: 20,
  offset: 0
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useTimelineStore = create<TimelineStore>()(
  persist(
    (set, get) => ({
      filter: { ...DEFAULT_FILTER },
      searchQuery: '',
      entries: [],
      offset: 0,
      hasMore: false,
      total: 0,
      loading: false,
      hydrated: false,

      setSearchQuery: (query) => {
        set({ searchQuery: query, offset: 0 })
        get().loadInitial()
      },

      setFilter: (newFilter) => {
        const merged = { ...get().filter, ...newFilter }
        set({ filter: merged, offset: 0 })
        get().loadInitial()
      },

      setTypeFilter: (types) => {
        set((state) => ({ filter: { ...state.filter, types } }))
        get().loadInitial()
      },

      setDateRange: (startDate, endDate) => {
        set((state) => ({
          filter: { ...state.filter, startDate, endDate }
        }))
        get().loadInitial()
      },

      setSourceFilter: (sources) => {
        set((state) => ({ filter: { ...state.filter, sources } }))
        get().loadInitial()
      },

      resetFilters: () => {
        set({ filter: { ...DEFAULT_FILTER }, searchQuery: '', offset: 0 })
        get().loadInitial()
      },

      loadInitial: () => {
        set({ loading: true, offset: 0 })
        try {
          const result = timelineManager.query({
            ...get().filter,
            offset: 0,
            limit: get().filter.limit ?? DEFAULT_FILTER.limit
          })
          set({
            entries: result.entries,
            total: result.total,
            hasMore: result.hasMore,
            offset: 0,
            loading: false,
            hydrated: true
          })
        } catch {
          set({ loading: false })
        }
      },

      loadMore: () => {
        const { filter, offset, hasMore, loading } = get()
        if (loading || !hasMore) return

        set({ loading: true })
        try {
          const nextOffset = offset + (filter.limit ?? DEFAULT_FILTER.limit!)
          const result = timelineManager.query({
            ...filter,
            offset: nextOffset,
            limit: filter.limit ?? DEFAULT_FILTER.limit!
          })
          set((state) => ({
            entries: [...state.entries, ...result.entries],
            total: result.total,
            hasMore: result.hasMore,
            offset: nextOffset,
            loading: false
          }))
        } catch {
          set({ loading: false })
        }
      },

      clear: () => {
        set({
          filter: { ...DEFAULT_FILTER },
          searchQuery: '',
          entries: [],
          offset: 0,
          hasMore: false,
          total: 0,
          loading: false
        })
      }
    }),
    {
      name: 'solo-leveling-timeline-store',
      partialize: (state) => ({
        filter: state.filter,
        searchQuery: state.searchQuery
      }),
      onRehydrateStorage: () => {
        return () => {
          useTimelineStore.getState().loadInitial()
        }
      }
    }
  )
)

// -----------------------------------------------------------------------------
// Auto-refresh on manager events
// -----------------------------------------------------------------------------

timelineManager.onEvent(() => {
  const store = useTimelineStore.getState()
  if (!store.loading) {
    store.loadInitial()
  }
})
