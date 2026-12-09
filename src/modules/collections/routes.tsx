/**
 * SOLO LEVELING - Collections Module Routes
 *
 * Defines the route configuration for the Collections module.
 * Pages are lazy-loaded via React.lazy for code splitting.
 *
 * @example
 * ```tsx
 * import { COLLECTIONS_ROUTES } from '@/modules/collections/routes'
 * import type { RouteConfig } from '@/modules/collections/routes'
 * ```
 */

import { lazy } from 'react'

/** A single route entry in the collections module */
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

/** Lazy-loaded page component */
const CollectionsPage = lazy(() => import('./pages/CollectionsPage'))

/** Base path for the Collections module */
export const COLLECTIONS_BASE_PATH = '/collections'

/** Collections module route definitions */
export const COLLECTIONS_ROUTES: RouteConfig[] = [
  {
    path: '/collections',
    label: 'Collections',
    Component: CollectionsPage,
    icon: 'Gem',
    exact: true
  }
]

/**
 * Returns the full route configuration for the Collections module.
 * Useful for merging into a root router configuration.
 */
export function getCollectionsRoutes(): RouteConfig[] {
  return COLLECTIONS_ROUTES
}