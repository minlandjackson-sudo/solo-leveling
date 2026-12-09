/**
 * SOLO LEVELING - Statistics Hooks
 *
 * React hooks for the statistics module.
 */

import { useMemo } from 'react'
import { useStatisticsStore } from '../store'
import { statisticsManager } from '../services'
import type { StatisticCategoryId, StatisticFilter, DashboardSummary } from '../types'

// -----------------------------------------------------------------------------
// Main Hook
// -----------------------------------------------------------------------------

/**
 * Main composable hook for the statistics module.
 * Provides filter state, query results, and actions.
 */
export function useStatistics() {
  const filter = useStatisticsStore((s) => s.filter)
  const queryResult = useStatisticsStore((s) => s.queryResult)
  const dashboardSummary = useStatisticsStore((s) => s.dashboardSummary)
  const hydrated = useStatisticsStore((s) => s.hydrated)

  const setFilter = useStatisticsStore((s) => s.setFilter)
  const resetFilter = useStatisticsStore((s) => s.resetFilter)
  const setCategoryFilter = useStatisticsStore((s) => s.setCategoryFilter)
  const setDateRange = useStatisticsStore((s) => s.setDateRange)
  const setSourceFilter = useStatisticsStore((s) => s.setSourceFilter)
  const refresh = useStatisticsStore((s) => s.refresh)
  const refreshDashboard = useStatisticsStore((s) => s.refreshDashboard)
  const clear = useStatisticsStore((s) => s.clear)

  const categories = useMemo(() => statisticsManager.getCategories(), [])
  const providerIds = useMemo(() => statisticsManager.getProviderIds(), [])
  const providers = useMemo(() => statisticsManager.getProviders(), [])

  return {
    filter,
    queryResult,
    dashboardSummary,
    hydrated,
    setFilter,
    resetFilter,
    setCategoryFilter,
    setDateRange,
    setSourceFilter,
    refresh,
    refreshDashboard,
    clear,
    categories,
    providerIds,
    providers
  }
}

// -----------------------------------------------------------------------------
// Selector Hooks
// -----------------------------------------------------------------------------

/**
 * Returns entries for a specific category.
 */
export function useCategoryEntries(categoryId: StatisticCategoryId, filter?: StatisticFilter) {
  const entries = useMemo(() => {
    try {
      return statisticsManager.getByCategory(categoryId, filter)
    } catch {
      return []
    }
  }, [categoryId, filter])

  return entries
}

/**
 * Returns entries for a specific source.
 */
export function useSourceEntries(sourceId: string, filter?: StatisticFilter) {
  const entries = useMemo(() => {
    try {
      return statisticsManager.getBySource(sourceId, filter)
    } catch {
      return []
    }
  }, [sourceId, filter])

  return entries
}

/**
 * Returns chart data points for the current filter.
 */
export function useChartData(filter?: StatisticFilter) {
  const data = useMemo(() => statisticsManager.getChartData(filter), [filter])
  return data
}

/**
 * Returns aggregations for the current filter.
 */
export function useAggregations(filter?: StatisticFilter) {
  const aggregations = useMemo(() => {
    const result = statisticsManager.query(filter ?? {})
    return result.aggregations
  }, [filter])

  return aggregations
}

/**
 * Returns the dashboard summary.
 */
export function useDashboardSummary(filter?: StatisticFilter) {
  const summary = useMemo(() => statisticsManager.buildDashboardSummary(filter), [filter])
  return summary as DashboardSummary
}

/**
 * Returns a specific category by ID.
 */
export function useCategory(categoryId: string) {
  const category = useMemo(() => statisticsManager.getCategory(categoryId), [categoryId])
  return category
}
