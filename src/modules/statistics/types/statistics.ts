/**
 * SOLO LEVELING - Statistics Types
 *
 * Core types for the statistics system.
 * Designed for dynamic registration by future modules.
 */

import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Category
// -----------------------------------------------------------------------------

/** Statistic category identifier */
export type StatisticCategoryId = 'general'
  | 'productivity'
  | 'learning'
  | 'health'
  | 'finance'
  | 'creativity'
  | 'habits'
  | 'projects'
  | 'goals'

/** Metadata for a statistic category */
export interface StatisticCategory {
  id: StatisticCategoryId
  name: string
  description: string
  icon: string
  color: string
  unit?: string
}

// -----------------------------------------------------------------------------
// Entry
// -----------------------------------------------------------------------------

/** A single statistic data point */
export interface StatisticEntry {
  id: ID
  categoryId: StatisticCategoryId
  label: string
  value: number
  unit?: string
  timestamp: ISODateString
  source: string
  metadata?: Record<string, unknown>
}

// -----------------------------------------------------------------------------
// Series
// -----------------------------------------------------------------------------

/** Time-series data point for charts */
export interface StatisticDataPoint {
  timestamp: ISODateString
  value: number
  label?: string
  categoryId?: StatisticCategoryId
  source?: string
}

/** A named series of data points */
export interface StatisticSeries {
  id: ID
  categoryId: StatisticCategoryId
  name: string
  dataPoints: StatisticDataPoint[]
  color?: string
  unit?: string
}

// -----------------------------------------------------------------------------
// Aggregation
// -----------------------------------------------------------------------------

/** Aggregation types */
export type AggregationType = 'sum' | 'average' | 'min' | 'max' | 'count' | 'median' | 'trend'

/** Computed aggregation over a set of entries */
export interface StatisticAggregation {
  type: AggregationType
  value: number
  unit?: string
  label?: string
  count: number
  period?: { start: ISODateString; end: ISODateString }
}

/** Aggregations grouped by category */
export interface CategoryAggregations {
  [categoryId: string]: StatisticAggregation[]
}

// -----------------------------------------------------------------------------
// Filter
// -----------------------------------------------------------------------------

/** Filter options for statistics queries */
export interface StatisticFilter {
  categoryIds?: StatisticCategoryId[]
  sourceIds?: string[]
  startDate?: ISODateString
  endDate?: ISODateString
  limit?: number
  offset?: number
  aggregation?: AggregationType
}

// -----------------------------------------------------------------------------
// Provider
// -----------------------------------------------------------------------------

/** Interface that modules implement to provide statistics */
export interface StatisticProvider {
  id: string
  name: string
  description: string
  categories: StatisticCategoryId[]
  getEntries(filter?: StatisticFilter): StatisticEntry[]
  getSeries(filter?: StatisticFilter): StatisticSeries[]
  getAggregations(filter?: StatisticFilter): CategoryAggregations
  onEvent?(event: StatisticEvent): void
}

// -----------------------------------------------------------------------------
// Events
// -----------------------------------------------------------------------------

/** Event emitted when a statistic is recorded */
export interface StatisticRecordedEvent {
  type: 'statistic:recorded'
  entry: StatisticEntry
  providerId: string
  at: ISODateString
}

/** Event emitted when statistics are cleared */
export interface StatisticClearedEvent {
  type: 'statistic:cleared'
  providerId: string
  categoryIds?: StatisticCategoryId[]
  at: ISODateString
}

/** Union of all statistic events */
export type StatisticEvent = StatisticRecordedEvent | StatisticClearedEvent

// -----------------------------------------------------------------------------
// Manager
// -----------------------------------------------------------------------------

/** Configuration for the statistics manager */
export interface StatisticsManagerConfig {
  maxEntriesPerProvider?: number
  defaultLimit?: number
  enableAutoTracking?: boolean
}

/** Result of a statistics query */
export interface StatisticsQueryResult {
  entries: StatisticEntry[]
  total: number
  limit: number
  offset: number
  aggregations: CategoryAggregations
}

/** Dashboard summary data */
export interface DashboardSummary {
  totalEntries: number
  categories: { id: StatisticCategoryId; count: number; latestValue?: number; trend?: number }[]
  topSources: { source: string; count: number; totalValue: number }[]
  recentEntries: StatisticEntry[]
  period: { start: ISODateString; end: ISODateString }
}
