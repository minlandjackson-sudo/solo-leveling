/**
 * SOLO LEVELING - Campaigns Module Routes
 *
 * Defines the route configuration for the Campaigns module.
 * Pages are lazy-loaded via React.lazy for code splitting.
 *
 * @example
 * ```tsx
 * import { CAMPAIGNS_ROUTES } from '@/modules/campaigns/routes'
 * import type { RouteConfig } from '@/modules/campaigns/routes'
 * ```
 */

import { lazy } from 'react'

/** A single route entry in the campaigns module */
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
const CampaignsPage = lazy(() => import('./pages/CampaignsPage'))

/** Base path for the Campaigns module */
export const CAMPAIGNS_BASE_PATH = '/campaigns'

/** Campaigns module route definitions */
export const CAMPAIGNS_ROUTES: RouteConfig[] = [
  {
    path: '/campaigns',
    label: 'Campaigns',
    Component: CampaignsPage,
    icon: 'ScrollText',
    exact: true
  }
]

/**
 * Returns the full route configuration for the Campaigns module.
 * Useful for merging into a root router configuration.
 */
export function getCampaignsRoutes(): RouteConfig[] {
  return CAMPAIGNS_ROUTES
}
