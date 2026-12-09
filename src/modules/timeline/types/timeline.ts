/**
 * SOLO LEVELING - Timeline Types
 *
 * Core types for the timeline system.
 * Designed for dynamic event registration by future modules.
 */

import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Event Types
// -----------------------------------------------------------------------------

/** Timeline event type identifiers */
export type TimelineEventType =
  | 'achievement'
  | 'rank_up'
  | 'level_up'
  | 'goal_completion'
  | 'project'
  | 'habit'
  | 'learning'
  | 'journal'
  | 'photo'
  | 'important_event'

// -----------------------------------------------------------------------------
// Category
// -----------------------------------------------------------------------------

/** Metadata for a timeline event category */
export interface TimelineCategory {
  id: TimelineEventType
  name: string
  description: string
  icon: string
  color: string
}

// -----------------------------------------------------------------------------
// Event
// -----------------------------------------------------------------------------

/** A single timeline event record */
export interface TimelineEvent {
  /** Unique identifier */
  id: ID
  /** Event type / category */
  type: TimelineEventType
  /** Display title */
  title: string
  /** Optional rich description */
  description?: string
  /** When the event occurred */
  timestamp: ISODateString
  /** Lucide icon name override */
  icon?: string
  /** HSL color string override */
  color?: string
  /** Type-specific payload */
  metadata?: Record<string, unknown>
  /** Provider that generated this event */
  source: string
}

// -----------------------------------------------------------------------------
// Filter
// -----------------------------------------------------------------------------

/** Filter options for timeline queries */
export interface TimelineFilter {
  /** Event types to include (empty = all) */
  types?: TimelineEventType[]
  /** Provider sources to include (empty = all) */
  sources?: string[]
  /** Start of date range (inclusive) */
  startDate?: ISODateString
  /** End of date range (inclusive) */
  endDate?: ISODateString
  /** Text search query */
  search?: string
  /** Maximum entries to return */
  limit?: number
  /** Number of entries to skip */
  offset?: number
}

// -----------------------------------------------------------------------------
// Provider
// -----------------------------------------------------------------------------

/** Interface that modules implement to contribute timeline events */
export interface TimelineProvider {
  /** Unique provider identifier */
  id: string
  /** Human-readable name */
  name: string
  /** Optional description */
  description?: string
  /** Returns events matching the filter */
  getEvents(filter?: TimelineFilter): TimelineEvent[]
  /** Optional callback when a new event is recorded */
  onEvent?(callback: (event: TimelineEvent) => void): () => void
}

// -----------------------------------------------------------------------------
// Query Result
// -----------------------------------------------------------------------------

/** Result of a timeline query with pagination support */
export interface TimelineQueryResult {
  /** Events in this page */
  entries: TimelineEvent[]
  /** Total matching events across all providers */
  total: number
  /** Whether more events are available */
  hasMore: boolean
  /** Current page size */
  limit: number
  /** Current offset */
  offset: number
}

// -----------------------------------------------------------------------------
// Manager Config
// -----------------------------------------------------------------------------

/** Configuration for the timeline manager */
export interface TimelineManagerConfig {
  /** Default page size for queries */
  defaultLimit?: number
  /** Maximum events to keep per provider */
  maxEventsPerProvider?: number
  /** Whether to deduplicate events by id */
  deduplicate?: boolean
}

// -----------------------------------------------------------------------------
// Stats
// -----------------------------------------------------------------------------

/** Aggregate counts by event type */
export interface TimelineStats {
  total: number
  byType: Record<TimelineEventType, number>
  bySource: Record<string, number>
  dateRange?: { start: ISODateString; end: ISODateString }
}
