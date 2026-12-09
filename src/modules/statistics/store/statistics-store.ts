/**
 * SOLO LEVELING - Statistics Store
 *
 * Zustand store for the statistics module.
 * Holds filter state, query results, and dashboard summary.
 * Automatically re-queries when the manager emits events.
 */

import { create } from 'zustand'
import type { StatisticFilter, StatisticsQueryResult, DashboardSummary, StatisticCategoryId } from '../types'
import { statisticsManager } from '../services'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface StatisticsState {
  /** Current filter applied to queries */
  filter: StatisticFilter
  /** Latest query result */
  queryResult: StatisticsQueryResult | null
  /** Dashboard summary */
  dashboardSummary: DashboardSummary | null
  /** Whether the store has been hydrated */
  hydrated: boolean
}

// -----------------------------------------------------------------------------
// Actions
// -----------------------------------------------------------------------------

interface StatisticsActions {
  /** Updates the current filter and re-queries */
  setFilter: (filter: Partial<StatisticFilter>) => void
  /** Resets the filter to defaults */
  resetFilter: () => void
  /** Sets category filter */
  setCategoryFilter: (categoryIds: StatisticCategoryId[]) => void
  /** Sets date range filter */
  setDateRange: (startDate?: string, endDate?: string) => void
  /** Sets source filter */
  setSourceFilter: (sourceIds: string[]) => void
  /** Refreshes query result from the manager */
  refresh: () => void
  /** Refreshes dashboard summary */
  refreshDashboard: () => void
  /** Clears all cached data */
  clear: () => void
}

export type StatisticsStore = StatisticsState & StatisticsActions

// -----------------------------------------------------------------------------
// Defaults
// -----------------------------------------------------------------------------

const DEFAULT_FILTER: StatisticFilter = {
  limit: 50,
  offset: 0
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useStatisticsStore = create<StatisticsStore>()((set, get) => ({
  filter: { ...DEFAULT_FILTER },
  queryResult: null,
  dashboardSummary: null,
  hydrated: false,

  setFilter: (newFilter) => {
    const merged = { ...get().filter, ...newFilter }
    set({ filter: merged })
    get().refresh()
  },

  resetFilter: () => {
    set({ filter: { ...DEFAULT_FILTER } })
    get().refresh()
  },

  setCategoryFilter: (categoryIds) => {
    set((state) => ({ filter: { ...state.filter, categoryIds } }))
    get().refresh()
  },

  setDateRange: (startDate, endDate) => {
    set((state) => ({
      filter: { ...state.filter, startDate, endDate }
    }))
    get().refresh()
  },

  setSourceFilter: (sourceIds) => {
    set((state) => ({ filter: { ...state.filter, sourceIds } }))
    get().refresh()
  },

  refresh: () => {
    try {
      const result = statisticsManager.query(get().filter)
      set({ queryResult: result })
    } catch {
      // Ignore query errors during hydration
    }
  },

  refreshDashboard: () => {
    try {
      const summary = statisticsManager.buildDashboardSummary(get().filter)
      set({ dashboardSummary: summary })
    } catch {
      // Ignore dashboard errors during hydration
    }
  },

  clear: () => {
    set({
      filter: { ...DEFAULT_FILTER },
      queryResult: null,
      dashboardSummary: null
    })
  }
}))

// -----------------------------------------------------------------------------
// Auto-refresh on manager events
// -----------------------------------------------------------------------------

statisticsManager.onEvent(() => {
  useStatisticsStore.getState().refresh()
  useStatisticsStore.getState().refreshDashboard()
})
