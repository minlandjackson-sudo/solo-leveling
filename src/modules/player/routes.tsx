/**
 * SOLO LEVELING - Player Module Routes
 *
 * Defines the route configuration for the Player module.
 * Pages are lazy-loaded via React.lazy for code splitting.
 *
 * These routes are ready to be integrated into a router
 * (e.g., react-router-dom) when routing is installed.
 *
 * @example
 * ```tsx
 * import { PLAYER_ROUTES } from '@/modules/player/routes'
 * import type { RouteConfig } from '@/modules/player/routes'
 * ```
 */

import { lazy } from 'react'

// -----------------------------------------------------------------------------
// Route Configuration Type
// -----------------------------------------------------------------------------

/** A single route entry in the player module */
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

const PlayerDashboardPage = lazy(
  () => import('./pages/PlayerDashboardPage')
)

const PlayerLevelingPage = lazy(
  () => import('./pages/PlayerLevelingPage')
)

// -----------------------------------------------------------------------------
// Route Definitions
// -----------------------------------------------------------------------------

/** Base path for the Player module */
export const PLAYER_BASE_PATH = '/player'

/** Player module route definitions */
export const PLAYER_ROUTES: RouteConfig[] = [
  {
    path: '/player',
    label: 'Player Dashboard',
    Component: PlayerDashboardPage,
    icon: 'User',
    exact: true
  },
  {
    path: '/player/leveling',
    label: 'Leveling',
    Component: PlayerLevelingPage,
    icon: 'BarChart3',
    exact: true
  }
]

/**
 * Returns the full route configuration for the Player module.
 * Useful for merging into a root router configuration.
 */
export function getPlayerRoutes(): RouteConfig[] {
  return PLAYER_ROUTES
}
