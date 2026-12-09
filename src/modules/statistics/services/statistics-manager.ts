/**
 * SOLO LEVELING - Statistics Manager
 *
 * Central hub for collecting, aggregating, and querying statistics
 * from registered provider modules.
 *
 * Features:
 * - Dynamic provider registration (future modules plug in here)
 * - Automatic tracking via event hooks
 * - Filtering by category, date range, source
 * - Aggregations (sum, average, min, max, count, median, trend)
 * - Time-series data for charts
 * - Dashboard summaries
 *
 * @example
 * ```ts
 * import { statisticsManager } from '@/modules/statistics'
 *
 * // Register a provider from another module
 * statisticsManager.registerProvider({
 *   id: 'xp',
 *   name: 'XP System',
 *   description: 'Experience points tracking',
 *   categories: ['general', 'productivity'],
 *   getEntries: () => [...],
 *   getSeries: () => [...],
 *   getAggregations: () => ({...})
 * })
 *
 * // Query statistics
 * const result = statisticsManager.query({
 *   categoryIds: ['productivity'],
 *   startDate: '2024-01-01',
 *   endDate: '2024-12-31'
 * })
 * ```
 */

import type {
  StatisticProvider,
  StatisticEntry,
  StatisticSeries,
  StatisticFilter,
  StatisticEvent,
  StatisticsManagerConfig,
  StatisticsQueryResult,
  DashboardSummary,
  StatisticCategoryId,
  CategoryAggregations,
  StatisticAggregation,
  AggregationType,
  StatisticDataPoint,
  StatisticCategory
} from '../types'
import { STATISTIC_CATEGORIES, STATISTIC_CATEGORY_MAP } from '../constants'
import {
  ProviderAlreadyRegisteredError,
  ProviderNotFoundError,
  CategoryNotFoundError
} from './errors'

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

const DEFAULT_CONFIG: Required<StatisticsManagerConfig> = {
  maxEntriesPerProvider: 1000,
  defaultLimit: 50,
  enableAutoTracking: true
}

// -----------------------------------------------------------------------------
// Statistics Manager
// -----------------------------------------------------------------------------

export class StatisticsManager {
  private providers = new Map<string, StatisticProvider>()
  private listeners = new Set<(event: StatisticEvent) => void>()
  private config: Required<StatisticsManagerConfig>

  constructor(config: StatisticsManagerConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  // ---------------------------------------------------------------------------
  // Provider Registration
  // ---------------------------------------------------------------------------

  /**
   * Registers a new statistics provider.
   * Future modules call this to plug into the statistics system.
   */
  registerProvider(provider: StatisticProvider): void {
    if (this.providers.has(provider.id)) {
      throw new ProviderAlreadyRegisteredError(provider.id)
    }
    this.providers.set(provider.id, provider)

    if (provider.onEvent && this.config.enableAutoTracking) {
      provider.onEvent({
        type: 'statistic:recorded',
        entry: {} as StatisticEntry,
        providerId: provider.id,
        at: new Date().toISOString()
      })
    }
  }

  /**
   * Unregisters a provider.
   */
  unregisterProvider(providerId: string): void {
    if (!this.providers.has(providerId)) {
      throw new ProviderNotFoundError(providerId)
    }
    this.providers.delete(providerId)
  }

  /**
   * Returns a registered provider by ID.
   */
  getProvider(providerId: string): StatisticProvider | undefined {
    return this.providers.get(providerId)
  }

  /**
   * Returns all registered provider IDs.
   */
  getProviderIds(): string[] {
    return Array.from(this.providers.keys())
  }

  /**
   * Returns all registered providers.
   */
  getProviders(): StatisticProvider[] {
    return Array.from(this.providers.values())
  }

  /**
   * Returns true if a provider is registered.
   */
  hasProvider(providerId: string): boolean {
    return this.providers.has(providerId)
  }

  // ---------------------------------------------------------------------------
  // Event System
  // ---------------------------------------------------------------------------

  /**
   * Subscribes to statistic events.
   * Returns an unsubscribe function.
   */
  onEvent(listener: (event: StatisticEvent) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * Emits a statistic event to all listeners.
   */
  private emit(event: StatisticEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event)
      } catch {
        // Ignore listener errors
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Recording
  // ---------------------------------------------------------------------------

  /**
   * Records a new statistic entry (delegates to the appropriate provider).
   */
  recordEntry(providerId: string, entry: StatisticEntry): void {
    const provider = this.providers.get(providerId)
    if (!provider) {
      throw new ProviderNotFoundError(providerId)
    }

    this.emit({
      type: 'statistic:recorded',
      entry,
      providerId,
      at: new Date().toISOString()
    })
  }

  /**
   * Clears statistics for a provider.
   */
  clearProvider(providerId: string, categoryIds?: StatisticCategoryId[]): void {
    const provider = this.providers.get(providerId)
    if (!provider) {
      throw new ProviderNotFoundError(providerId)
    }

    this.emit({
      type: 'statistic:cleared',
      providerId,
      categoryIds,
      at: new Date().toISOString()
    })
  }

  // ---------------------------------------------------------------------------
  // Querying
  // ---------------------------------------------------------------------------

  /**
   * Queries all registered providers with the given filter.
   */
  query(filter: StatisticFilter = {}): StatisticsQueryResult {
    const limit = filter.limit ?? this.config.defaultLimit
    const offset = filter.offset ?? 0

    const allEntries: StatisticEntry[] = []
    const allSeries: StatisticSeries[] = []

    for (const provider of this.providers.values()) {
      if (filter.categoryIds && filter.categoryIds.length > 0) {
        const providerCategories = provider.categories
        const hasMatching = filter.categoryIds.some((c) => providerCategories.includes(c))
        if (!hasMatching) continue
      }

      allEntries.push(...provider.getEntries(filter))
      allSeries.push(...provider.getSeries(filter))
    }

    const filtered = this.applyFilters(allEntries, filter)
    const total = filtered.length
    const paginated = filtered.slice(offset, offset + limit)
    const aggregations = this.computeAggregations(filtered, filter.aggregation)

    return {
      entries: paginated,
      total,
      limit,
      offset,
      aggregations
    }
  }

  /**
   * Returns chart-ready data points from all providers.
   */
  getChartData(filter: StatisticFilter = {}): StatisticDataPoint[] {
    const points: StatisticDataPoint[] = []

    for (const provider of this.providers.values()) {
      if (filter.categoryIds && filter.categoryIds.length > 0) {
        const hasMatching = filter.categoryIds.some((c) => provider.categories.includes(c))
        if (!hasMatching) continue
      }

      const series = provider.getSeries(filter)
      for (const s of series) {
        if (filter.categoryIds && filter.categoryIds.length > 0 && !filter.categoryIds.includes(s.categoryId)) {
          continue
        }
        points.push(...s.dataPoints)
      }
    }

    return points.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  }

  /**
   * Returns entries for a specific category.
   */
  getByCategory(categoryId: StatisticCategoryId, filter: Omit<StatisticFilter, 'categoryIds'> = {}): StatisticEntry[] {
    if (!STATISTIC_CATEGORY_MAP[categoryId]) {
      throw new CategoryNotFoundError(categoryId)
    }

    const result = this.query({ ...filter, categoryIds: [categoryId] })
    return result.entries
  }

  /**
   * Returns entries for a specific source.
   */
  getBySource(sourceId: string, filter: Omit<StatisticFilter, 'sourceIds'> = {}): StatisticEntry[] {
    const result = this.query({ ...filter, sourceIds: [sourceId] })
    return result.entries.filter((e) => e.source === sourceId)
  }

  // ---------------------------------------------------------------------------
  // Aggregations
  // ---------------------------------------------------------------------------

  /**
   * Computes aggregations over the given entries.
   */
  computeAggregations(entries: StatisticEntry[], aggregationType?: AggregationType): CategoryAggregations {
    const grouped = new Map<string, StatisticEntry[]>()

    for (const entry of entries) {
      const existing = grouped.get(entry.categoryId) ?? []
      existing.push(entry)
      grouped.set(entry.categoryId, existing)
    }

    const result: CategoryAggregations = {}

    for (const [categoryId, categoryEntries] of grouped) {
      const values = categoryEntries.map((e) => e.value)
      const aggregations: StatisticAggregation[] = []

      if (values.length === 0) continue

      const types: AggregationType[] = aggregationType
        ? [aggregationType]
        : ['sum', 'average', 'min', 'max', 'count']

      for (const type of types) {
        const agg = this.computeAggregation(type, values, categoryEntries)
        if (agg) aggregations.push(agg)
      }

      result[categoryId] = aggregations
    }

    return result
  }

  /**
   * Computes a single aggregation type over values.
   */
  private computeAggregation(
    type: AggregationType,
    values: number[],
    entries: StatisticEntry[]
  ): StatisticAggregation | null {
    const unit = entries[0]?.unit
    const sorted = [...values].sort((a, b) => a - b)

    switch (type) {
      case 'sum':
        return { type: 'sum', value: values.reduce((a, b) => a + b, 0), unit, count: values.length }
      case 'average':
        return { type: 'average', value: values.reduce((a, b) => a + b, 0) / values.length, unit, count: values.length }
      case 'min':
        return { type: 'min', value: sorted[0] ?? 0, unit, count: values.length }
      case 'max':
        return { type: 'max', value: sorted[sorted.length - 1] ?? 0, unit, count: values.length }
      case 'count':
        return { type: 'count', value: values.length, unit, count: values.length }
      case 'median': {
        const mid = Math.floor(sorted.length / 2)
        return { type: 'median', value: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2, unit, count: values.length }
      }
      case 'trend': {
        if (values.length < 2) return { type: 'trend', value: 0, unit, count: values.length, label: 'Insufficient data' }
        const first = values.slice(0, Math.floor(values.length / 2))
        const second = values.slice(Math.floor(values.length / 2))
        const avg1 = first.reduce((a, b) => a + b, 0) / first.length
        const avg2 = second.reduce((a, b) => a + b, 0) / second.length
        const trend = avg1 === 0 ? 0 : ((avg2 - avg1) / avg1) * 100
        return { type: 'trend', value: trend, unit: '%', count: values.length, label: trend > 0 ? 'Increasing' : trend < 0 ? 'Decreasing' : 'Stable' }
      }
      default:
        return null
    }
  }

  // ---------------------------------------------------------------------------
  // Filtering
  // ---------------------------------------------------------------------------

  /**
   * Applies date range and source filters to entries.
   */
  private applyFilters(entries: StatisticEntry[], filter: StatisticFilter): StatisticEntry[] {
    let result = entries

    if (filter.startDate) {
      const start = new Date(filter.startDate).getTime()
      result = result.filter((e) => new Date(e.timestamp).getTime() >= start)
    }

    if (filter.endDate) {
      const end = new Date(filter.endDate).getTime()
      result = result.filter((e) => new Date(e.timestamp).getTime() <= end)
    }

    if (filter.sourceIds && filter.sourceIds.length > 0) {
      result = result.filter((e) => filter.sourceIds!.includes(e.source))
    }

    return result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }

  // ---------------------------------------------------------------------------
  // Dashboard
  // ---------------------------------------------------------------------------

  /**
   * Builds a dashboard summary from all providers.
   */
  buildDashboardSummary(filter: StatisticFilter = {}): DashboardSummary {
    const result = this.query(filter)
    const now = new Date()
    const periodStart = filter.startDate ?? new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
    const periodEnd = filter.endDate ?? now.toISOString()

    const categoryCounts = new Map<string, { count: number; latestValue?: number; values: number[] }>()
    const sourceCounts = new Map<string, { count: number; totalValue: number }>()

    for (const entry of result.entries) {
      const cat = categoryCounts.get(entry.categoryId) ?? { count: 0, values: [] }
      cat.count++
      cat.values.push(entry.value)
      categoryCounts.set(entry.categoryId, cat)

      const src = sourceCounts.get(entry.source) ?? { count: 0, totalValue: 0 }
      src.count++
      src.totalValue += entry.value
      sourceCounts.set(entry.source, src)
    }

    const categories = Array.from(categoryCounts.entries()).map(([id, data]) => ({
      id: id as StatisticCategoryId,
      count: data.count,
      latestValue: data.values[0],
      trend: this.computeTrend(data.values)
    }))

    const topSources = Array.from(sourceCounts.entries())
      .map(([source, data]) => ({ source, count: data.count, totalValue: data.totalValue }))
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5)

    return {
      totalEntries: result.total,
      categories,
      topSources,
      recentEntries: result.entries.slice(0, 10),
      period: { start: periodStart, end: periodEnd }
    }
  }

  /**
   * Computes a simple trend from a series of values.
   */
  private computeTrend(values: number[]): number {
    if (values.length < 2) return 0
    const first = values.slice(0, Math.floor(values.length / 2))
    const second = values.slice(Math.floor(values.length / 2))
    const avg1 = first.reduce((a, b) => a + b, 0) / first.length
    const avg2 = second.reduce((a, b) => a + b, 0) / second.length
    return avg1 === 0 ? 0 : ((avg2 - avg1) / avg1) * 100
  }

  // ---------------------------------------------------------------------------
  // Categories
  // ---------------------------------------------------------------------------

  /**
   * Returns all available categories.
   */
  getCategories() {
    return STATISTIC_CATEGORIES
  }

  /**
   * Returns a category by ID.
   */
  getCategory(categoryId: string): StatisticCategory | undefined {
    return STATISTIC_CATEGORY_MAP[categoryId]
  }

  // ---------------------------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------------------------

  /**
   * Updates the manager configuration.
   */
  setConfig(config: Partial<StatisticsManagerConfig>): void {
    this.config = { ...this.config, ...config }
  }

  /**
   * Returns the current configuration.
   */
  getConfig(): StatisticsManagerConfig {
    return { ...this.config }
  }

  // ---------------------------------------------------------------------------
  // Lifecycle
  // ---------------------------------------------------------------------------

  /**
   * Clears all providers and listeners.
   */
  reset(): void {
    this.providers.clear()
    this.listeners.clear()
  }
}

// -----------------------------------------------------------------------------
// Singleton Instance
// -----------------------------------------------------------------------------

export const statisticsManager = new StatisticsManager()
