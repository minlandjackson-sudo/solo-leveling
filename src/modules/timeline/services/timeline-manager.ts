/**
 * SOLO LEVELING - Timeline Manager
 *
 * Central hub for collecting, filtering, searching, and paginating
 * timeline events from registered provider modules.
 *
 * Features:
 * - Dynamic provider registration (future modules plug in here)
 * - Direct event recording for real-time events
 * - Chronological sorting (newest first)
 * - Filtering by type, source, date range
 * - Text search across title and description
 * - Pagination support for infinite scrolling
 * - Event statistics
 *
 * @example
 * ```ts
 * import { timelineManager } from '@/modules/timeline'
 *
 * // Register a provider from another module
 * timelineManager.registerProvider({
 *   id: 'achievements',
 *   name: 'Achievements',
 *   getEvents: (filter) => [...]
 * })
 *
 * // Record a real-time event
 * timelineManager.recordEvent({
 *   type: 'level_up',
 *   title: 'Reached Level 10',
 *   timestamp: new Date().toISOString(),
 *   source: 'player'
 * })
 *
 * // Query with filters and pagination
 * const result = timelineManager.query({
 *   types: ['level_up', 'rank_up'],
 *   limit: 20,
 *   offset: 0
 * })
 * ```
 */

import type {
  TimelineProvider,
  TimelineEvent,
  TimelineFilter,
  TimelineQueryResult,
  TimelineManagerConfig,
  TimelineStats,
  TimelineEventType,
  TimelineCategory
} from '../types'
import { TIMELINE_CATEGORIES, TIMELINE_CATEGORY_MAP } from '../constants'
import {
  ProviderAlreadyRegisteredError,
  ProviderNotFoundError
} from './errors'

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

const DEFAULT_CONFIG: Required<TimelineManagerConfig> = {
  defaultLimit: 20,
  maxEventsPerProvider: 5000,
  deduplicate: true
}

// -----------------------------------------------------------------------------
// Timeline Manager
// -----------------------------------------------------------------------------

export class TimelineManager {
  private providers = new Map<string, TimelineProvider>()
  private events: TimelineEvent[] = []
  private listeners = new Set<(event: TimelineEvent) => void>()
  private config: Required<TimelineManagerConfig>

  constructor(config: TimelineManagerConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  // ---------------------------------------------------------------------------
  // Provider Registration
  // ---------------------------------------------------------------------------

  /**
   * Registers a new timeline provider.
   * Future modules call this to plug into the timeline system.
   */
  registerProvider(provider: TimelineProvider): void {
    if (this.providers.has(provider.id)) {
      throw new ProviderAlreadyRegisteredError(provider.id)
    }
    this.providers.set(provider.id, provider)

    if (provider.onEvent) {
      provider.onEvent((event: TimelineEvent) => {
        this.emit(event)
      })
    }
  }

  /**
   * Unregisters a provider.
   */
  unregisterProvider(providerId: string): void {
    if (!this.providers.has(providerId)) {
      throw new ProviderNotFoundError(providerId)
    }
    this.providers.delete(providerId)
  }

  /**
   * Returns a registered provider by ID.
   */
  getProvider(providerId: string): TimelineProvider | undefined {
    return this.providers.get(providerId)
  }

  /**
   * Returns all registered provider IDs.
   */
  getProviderIds(): string[] {
    return Array.from(this.providers.keys())
  }

  /**
   * Returns all registered providers.
   */
  getProviders(): TimelineProvider[] {
    return Array.from(this.providers.values())
  }

  /**
   * Returns true if a provider is registered.
   */
  hasProvider(providerId: string): boolean {
    return this.providers.has(providerId)
  }

  // ---------------------------------------------------------------------------
  // Event Recording
  // ---------------------------------------------------------------------------

  /**
   * Records a new timeline event directly.
   * Useful for real-time events from any module.
   */
  recordEvent(event: Omit<TimelineEvent, 'id' | 'source'> & { source?: string }): TimelineEvent {
    const source = event.source ?? 'direct'
    const fullEvent: TimelineEvent = {
      ...event,
      id: `timeline-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      source
    }

    if (this.config.deduplicate) {
      const existing = this.events.find((e) => e.id === fullEvent.id)
      if (existing) return existing
    }

    this.events.push(fullEvent)
    this.trimEvents()
    this.emit(fullEvent)
    return fullEvent
  }

  /**
   * Records multiple events in batch.
   */
  recordEvents(events: Array<Omit<TimelineEvent, 'id' | 'source'> & { source?: string }>): TimelineEvent[] {
    return events.map((e) => this.recordEvent(e))
  }

  /**
   * Clears all events from a specific provider.
   */
  clearProvider(providerId: string): void {
    if (!this.providers.has(providerId)) {
      throw new ProviderNotFoundError(providerId)
    }
    this.events = this.events.filter((e) => e.source !== providerId)
  }

  /**
   * Clears all events.
   */
  clearAll(): void {
    this.events = []
  }

  // ---------------------------------------------------------------------------
  // Querying
  // ---------------------------------------------------------------------------

  /**
   * Queries timeline events with filtering, searching, and pagination.
   * Events are always sorted by timestamp descending (newest first).
   */
  query(filter: TimelineFilter = {}): TimelineQueryResult {
    const limit = filter.limit ?? this.config.defaultLimit
    const offset = filter.offset ?? 0

    let results = this.collectEvents()

    results = this.applyFilters(results, filter)
    results = this.applySearch(results, filter.search)
    results = this.applySorting(results)

    const total = results.length
    const paginated = results.slice(offset, offset + limit)

    return {
      entries: paginated,
      total,
      hasMore: offset + limit < total,
      limit,
      offset
    }
  }

  /**
   * Returns all events without pagination (for export or full view).
   */
  getAll(filter: TimelineFilter = {}): TimelineEvent[] {
    let results = this.collectEvents()
    results = this.applyFilters(results, filter)
    results = this.applySearch(results, filter.search)
    results = this.applySorting(results)
    return results
  }

  /**
   * Collects events from all providers.
   */
  private collectEvents(): TimelineEvent[] {
    const allEvents: TimelineEvent[] = [...this.events]

    for (const provider of this.providers.values()) {
      try {
        const providerEvents = provider.getEvents()
        allEvents.push(...providerEvents)
      } catch {
        // Skip providers that fail to return events
      }
    }

    return allEvents
  }

  // ---------------------------------------------------------------------------
  // Filtering
  // ---------------------------------------------------------------------------

  /**
   * Applies type, source, and date range filters.
   */
  private applyFilters(events: TimelineEvent[], filter: TimelineFilter): TimelineEvent[] {
    let results = events

    if (filter.types && filter.types.length > 0) {
      results = results.filter((e) => filter.types!.includes(e.type))
    }

    if (filter.sources && filter.sources.length > 0) {
      results = results.filter((e) => filter.sources!.includes(e.source))
    }

    if (filter.startDate) {
      const start = new Date(filter.startDate).getTime()
      results = results.filter((e) => new Date(e.timestamp).getTime() >= start)
    }

    if (filter.endDate) {
      const end = new Date(filter.endDate).getTime()
      results = results.filter((e) => new Date(e.timestamp).getTime() <= end)
    }

    return results
  }

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  /**
   * Applies text search across title and description.
   */
  private applySearch(events: TimelineEvent[], query?: string): TimelineEvent[] {
    if (!query || query.trim().length === 0) return events

    const normalizedQuery = query.trim().toLowerCase()

    return events.filter((e) => {
      const titleMatch = e.title.toLowerCase().includes(normalizedQuery)
      const descMatch = e.description?.toLowerCase().includes(normalizedQuery)
      const typeMatch = e.type.toLowerCase().includes(normalizedQuery)
      const sourceMatch = e.source.toLowerCase().includes(normalizedQuery)
      return titleMatch || descMatch || typeMatch || sourceMatch
    })
  }

  // ---------------------------------------------------------------------------
  // Sorting
  // ---------------------------------------------------------------------------

  /**
   * Sorts events by timestamp descending (newest first).
   */
  private applySorting(events: TimelineEvent[]): TimelineEvent[] {
    return events.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }

  // ---------------------------------------------------------------------------
  // Event System
  // ---------------------------------------------------------------------------

  /**
   * Subscribes to new timeline events.
   * Returns an unsubscribe function.
   */
  onEvent(listener: (event: TimelineEvent) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * Emits a new event to all listeners.
   */
  private emit(event: TimelineEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event)
      } catch {
        // Ignore listener errors
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Statistics
  // ---------------------------------------------------------------------------

  /**
   * Computes timeline statistics.
   */
  getStats(filter: TimelineFilter = {}): TimelineStats {
    const results = this.getAll(filter)

    const byType: Record<TimelineEventType, number> = {
      achievement: 0,
      rank_up: 0,
      level_up: 0,
      goal_completion: 0,
      project: 0,
      habit: 0,
      learning: 0,
      journal: 0,
      photo: 0,
      important_event: 0
    }

    const bySource: Record<string, number> = {}

    for (const event of results) {
      byType[event.type]++
      bySource[event.source] = (bySource[event.source] || 0) + 1
    }

    const timestamps = results.map((e) => new Date(e.timestamp).getTime())
    const dateRange =
      timestamps.length > 0
        ? {
            start: new Date(Math.min(...timestamps)).toISOString(),
            end: new Date(Math.max(...timestamps)).toISOString()
          }
        : undefined

    return {
      total: results.length,
      byType,
      bySource,
      dateRange
    }
  }

  // -----------------------------------------------------------------------------
  // Categories
  // -----------------------------------------------------------------------------

  /**
   * Returns all available event categories.
   */
  getCategories() {
    return TIMELINE_CATEGORIES
  }

  /**
   * Returns a category by ID.
   */
  getCategory(categoryId: string): TimelineCategory | undefined {
    return TIMELINE_CATEGORY_MAP[categoryId]
  }

  // -----------------------------------------------------------------------------
  // Maintenance
  // -----------------------------------------------------------------------------

  /**
   * Trims events to stay within maxEventsPerProvider limits.
   */
  private trimEvents(): void {
    if (this.events.length > this.config.maxEventsPerProvider) {
      this.events = this.events.slice(-this.config.maxEventsPerProvider)
    }
  }

  /**
   * Updates the manager configuration.
   */
  setConfig(config: Partial<TimelineManagerConfig>): void {
    this.config = { ...this.config, ...config }
  }

  /**
   * Returns the current configuration.
   */
  getConfig(): TimelineManagerConfig {
    return { ...this.config }
  }

  // -----------------------------------------------------------------------------
  // Lifecycle
  // -----------------------------------------------------------------------------

  /**
   * Clears all providers, events, and listeners.
   */
  reset(): void {
    this.providers.clear()
    this.events = []
    this.listeners.clear()
  }
}

// -----------------------------------------------------------------------------
// Singleton Instance
// -----------------------------------------------------------------------------

export const timelineManager = new TimelineManager()
