/**
 * SOLO LEVELING - Timeline Module Barrel
 *
 * Central export point for the entire Timeline module.
 * Consumers can import from this barrel or drill into specific
 * sub-modules (e.g., '@/modules/timeline/types').
 *
 * @example
 * ```ts
 * // Import everything from the module
 * import { TIMELINE_ROUTES, useTimeline, timelineManager } from '@/modules/timeline'
 * import type { TimelineEvent, TimelineFilter } from '@/modules/timeline'
 * ```
 */

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------
export {
  TIMELINE_CATEGORIES,
  TIMELINE_CATEGORY_MAP
} from './constants'
export type { TimelineCategory } from './constants'

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------
export type {
  TimelineEventType,
  TimelineCategory,
  TimelineEvent,
  TimelineFilter,
  TimelineProvider,
  TimelineQueryResult,
  TimelineManagerConfig,
  TimelineStats
} from './types'

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
export {
  TimelineManager,
  timelineManager,
  TimelineError,
  ProviderAlreadyRegisteredError,
  ProviderNotFoundError,
  InvalidEventTypeError,
  InvalidFilterError
} from './services'

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------
export { useTimelineStore } from './store'
export type { TimelineStore } from './store'

// -----------------------------------------------------------------------------
// Hooks
// -----------------------------------------------------------------------------
export {
  useTimeline,
  useTimelineEvents,
  useSourceEvents,
  useTimelineStats,
  useTimelineCategory,
  useTimelineProviders
} from './hooks'

// -----------------------------------------------------------------------------
// Components
// -----------------------------------------------------------------------------
export {
  TimelineDashboard,
  TimelineEventCard,
  TimelineFilters,
  TimelineSearch,
  TimelineList
} from './components'
export type {
  TimelineDashboardProps,
  TimelineEventCardProps,
  TimelineFiltersProps,
  TimelineSearchProps,
  TimelineListProps
} from './components'

// -----------------------------------------------------------------------------
// Routes
// -----------------------------------------------------------------------------
export { TIMELINE_BASE_PATH, TIMELINE_ROUTES, getTimelineRoutes } from './routes'
export type { RouteConfig } from './routes'
