/**
 * SOLO LEVELING - Identity Module Routes
 *
 * Defines the route configuration for the Identity module.
 * Pages are lazy-loaded via React.lazy for code splitting.
 *
 * @example
 * ```tsx
 * import { IDENTITY_ROUTES } from '@/modules/identity/routes'
 * import type { RouteConfig } from '@/modules/identity/routes'
 * ```
 */

import { lazy } from 'react'

// -----------------------------------------------------------------------------
// Route Configuration Type
// -----------------------------------------------------------------------------

/** A single route entry in the identity module */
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

const IdentityPage = lazy(
  () => import('./pages').then((m) => ({ default: m.IdentityPage }))
)

// -----------------------------------------------------------------------------
// Route Definitions
// -----------------------------------------------------------------------------

/** Base path for the Identity module */
export const IDENTITY_BASE_PATH = '/identity'

/** Identity module route definitions */
export const IDENTITY_ROUTES: RouteConfig[] = [
  {
    path: '/identity',
    label: 'Identity',
    Component: IdentityPage,
    icon: 'UserCheck',
    exact: true
  }
]

/**
 * Returns the full route configuration for the Identity module.
 * Useful for merging into a root router configuration.
 */
export function getIdentityRoutes(): RouteConfig[] {
  return IDENTITY_ROUTES
}
