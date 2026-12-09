/**
 * SOLO LEVELING - Timeline Module Routes
 *
 * Defines the route configuration for the Timeline module.
 * Pages are lazy-loaded via React.lazy for code splitting.
 *
 * @example
 * ```tsx
 * import { TIMELINE_ROUTES } from '@/modules/timeline/routes'
 * import type { RouteConfig } from '@/modules/timeline/routes'
 * ```
 */

import { lazy } from 'react'

// -----------------------------------------------------------------------------
// Route Configuration Type
// -----------------------------------------------------------------------------

/** A single route entry in the timeline module */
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

const TimelinePage = lazy(
  () => import('./pages').then((m) => ({ default: m.TimelinePage }))
)

// -----------------------------------------------------------------------------
// Route Definitions
// -----------------------------------------------------------------------------

/** Base path for the Timeline module */
export const TIMELINE_BASE_PATH = '/timeline'

/** Timeline module route definitions */
export const TIMELINE_ROUTES: RouteConfig[] = [
  {
    path: '/timeline',
    label: 'Timeline',
    Component: TimelinePage,
    icon: 'ScrollText',
    exact: true
  }
]

/**
 * Returns the full route configuration for the Timeline module.
 * Useful for merging into a root router configuration.
 */
export function getTimelineRoutes(): RouteConfig[] {
  return TIMELINE_ROUTES
}
