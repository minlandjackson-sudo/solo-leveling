/**
 * SOLO LEVELING - Timeline Hooks
 *
 * React hooks for the timeline module.
 */

import { useMemo } from 'react'
import { useTimelineStore } from '../store'
import { timelineManager } from '../services'
import type { TimelineEventType, TimelineFilter, TimelineStats } from '../types'

// -----------------------------------------------------------------------------
// Main Hook
// -----------------------------------------------------------------------------

/**
 * Main composable hook for the timeline module.
 * Provides filter state, paginated entries, and actions.
 */
export function useTimeline() {
  const filter = useTimelineStore((s) => s.filter)
  const searchQuery = useTimelineStore((s) => s.searchQuery)
  const entries = useTimelineStore((s) => s.entries)
  const offset = useTimelineStore((s) => s.offset)
  const hasMore = useTimelineStore((s) => s.hasMore)
  const total = useTimelineStore((s) => s.total)
  const loading = useTimelineStore((s) => s.loading)
  const hydrated = useTimelineStore((s) => s.hydrated)

  const setSearchQuery = useTimelineStore((s) => s.setSearchQuery)
  const setFilter = useTimelineStore((s) => s.setFilter)
  const setTypeFilter = useTimelineStore((s) => s.setTypeFilter)
  const setDateRange = useTimelineStore((s) => s.setDateRange)
  const setSourceFilter = useTimelineStore((s) => s.setSourceFilter)
  const resetFilters = useTimelineStore((s) => s.resetFilters)
  const loadInitial = useTimelineStore((s) => s.loadInitial)
  const loadMore = useTimelineStore((s) => s.loadMore)
  const clear = useTimelineStore((s) => s.clear)

  const categories = useMemo(() => timelineManager.getCategories(), [])
  const providerIds = useMemo(() => timelineManager.getProviderIds(), [])
  const providers = useMemo(() => timelineManager.getProviders(), [])
  const stats = useMemo(() => timelineManager.getStats(filter), [filter])

  return {
    filter,
    searchQuery,
    entries,
    offset,
    hasMore,
    total,
    loading,
    hydrated,
    setSearchQuery,
    setFilter,
    setTypeFilter,
    setDateRange,
    setSourceFilter,
    resetFilters,
    loadInitial,
    loadMore,
    clear,
    categories,
    providerIds,
    providers,
    stats
  }
}

// -----------------------------------------------------------------------------
// Selector Hooks
// -----------------------------------------------------------------------------

/**
 * Returns events for a specific type.
 */
export function useTimelineEvents(type: TimelineEventType, filter?: TimelineFilter) {
  const events = useMemo(() => {
    return timelineManager.query({ ...filter, types: [type] }).entries
  }, [type, filter])
  return events
}

/**
 * Returns events for a specific source.
 */
export function useSourceEvents(sourceId: string, filter?: TimelineFilter) {
  const events = useMemo(() => {
    return timelineManager.query({ ...filter, sources: [sourceId] }).entries
  }, [sourceId, filter])
  return events
}

/**
 * Returns timeline statistics.
 */
export function useTimelineStats(filter?: TimelineFilter) {
  const stats = useMemo(() => timelineManager.getStats(filter), [filter])
  return stats as TimelineStats
}

/**
 * Returns a specific category by ID.
 */
export function useTimelineCategory(categoryId: string) {
  const category = useMemo(() => timelineManager.getCategory(categoryId), [categoryId])
  return category
}

/**
 * Returns all registered providers.
 */
export function useTimelineProviders() {
  const providers = useMemo(() => timelineManager.getProviders(), [])
  return providers
}
