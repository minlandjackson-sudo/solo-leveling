/**
 * SOLO LEVELING - Statistics Module Routes
 *
 * Defines the route configuration for the Statistics module.
 * Pages are lazy-loaded via React.lazy for code splitting.
 *
 * @example
 * ```tsx
 * import { STATISTICS_ROUTES } from '@/modules/statistics/routes'
 * import type { RouteConfig } from '@/modules/statistics/routes'
 * ```
 */

import { lazy } from 'react'

// -----------------------------------------------------------------------------
// Route Configuration Type
// -----------------------------------------------------------------------------

/** A single route entry in the statistics module */
export interface RouteConfig {
  /** URL path (relative to the module base) */
  path: string
  /** Display label for navigation */
  label: string
  /** Lazy-loaded page component */
  Component: React.LazyExoticComponent<React.ComponentType>
  /** Optional icon name for navigation */
  icon?: string
  /** Whether the route is exact (no sub-routes) */
  exact?: boolean
}

// -----------------------------------------------------------------------------
// Lazy-Loaded Page Components
// -----------------------------------------------------------------------------

const StatisticsPage = lazy(
  () => import('./pages').then((m) => ({ default: m.StatisticsPage }))
)

// -----------------------------------------------------------------------------
// Route Definitions
// -----------------------------------------------------------------------------

/** Base path for the Statistics module */
export const STATISTICS_BASE_PATH = '/statistics'

/** Statistics module route definitions */
export const STATISTICS_ROUTES: RouteConfig[] = [
  {
    path: '/statistics',
    label: 'Statistics',
    Component: StatisticsPage,
    icon: 'BarChart3',
    exact: true
  }
]

/**
 * Returns the full route configuration for the Statistics module.
 * Useful for merging into a root router configuration.
 */
export function getStatisticsRoutes(): RouteConfig[] {
  return STATISTICS_ROUTES
}
