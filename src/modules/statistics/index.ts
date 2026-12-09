/**
 * SOLO LEVELING - Statistics Module Barrel
 *
 * Central export point for the entire Statistics module.
 * Consumers can import from this barrel or drill into specific
 * sub-modules (e.g., '@/modules/statistics/types').
 *
 * @example
 * ```ts
 * // Import everything from the module
 * import { STATISTICS_ROUTES, useStatistics, statisticsManager } from '@/modules/statistics'
 * import type { StatisticEntry, StatisticFilter } from '@/modules/statistics'
 * ```
 */

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------
export {
  STATISTIC_CATEGORIES,
  STATISTIC_CATEGORY_MAP
} from './constants'
export type { StatisticCategory } from './constants'

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------
export type {
  StatisticCategoryId,
  StatisticCategory,
  StatisticEntry,
  StatisticDataPoint,
  StatisticSeries,
  AggregationType,
  StatisticAggregation,
  CategoryAggregations,
  StatisticFilter,
  StatisticProvider,
  StatisticRecordedEvent,
  StatisticClearedEvent,
  StatisticEvent,
  StatisticsManagerConfig,
  StatisticsQueryResult,
  DashboardSummary
} from './types'

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
export {
  StatisticsManager,
  statisticsManager,
  StatisticsError,
  ProviderAlreadyRegisteredError,
  ProviderNotFoundError,
  CategoryNotFoundError,
  InvalidFilterError
} from './services'

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------
export { useStatisticsStore } from './store'
export type { StatisticsStore } from './store'

// -----------------------------------------------------------------------------
// Hooks
// -----------------------------------------------------------------------------
export {
  useStatistics,
  useCategoryEntries,
  useSourceEntries,
  useChartData,
  useAggregations,
  useDashboardSummary,
  useCategory
} from './hooks'

// -----------------------------------------------------------------------------
// Components
// -----------------------------------------------------------------------------
export {
  StatisticsDashboard,
  StatisticsFilters,
  StatisticsChart,
  StatisticsCard,
  StatisticsTable,
  CategoryBreakdown
} from './components'
export type {
  StatisticsDashboardProps,
  StatisticsFiltersProps,
  StatisticsChartProps,
  StatisticsCardProps,
  StatisticsTableProps,
  CategoryBreakdownProps
} from './components'

// -----------------------------------------------------------------------------
// Routes
// -----------------------------------------------------------------------------
export { STATISTICS_BASE_PATH, STATISTICS_ROUTES, getStatisticsRoutes } from './routes'
export type { RouteConfig } from './routes'
