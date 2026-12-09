/**
 * SOLO LEVELING - TimelineDashboard Component
 *
 * Main dashboard layout for the timeline module.
 * Composes search, filters, stats, and the infinite-scrolling event list.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import { TimelineSearch } from './TimelineSearch'
import { TimelineFilters } from './TimelineFilters'
import { TimelineList } from './TimelineList'
import { useTimeline } from '../hooks'

export interface TimelineDashboardProps {
  /** Additional class names */
  className?: string
}

/**
 * Main timeline dashboard.
 */
export const TimelineDashboard: FC<TimelineDashboardProps> = ({ className }) => {
  const { entries, total, loading, providers, stats } = useTimeline()

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Timeline</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your life story, chronologically recorded. {total} events across {providers.length} source{providers.length !== 1 ? 's' : ''}.
        </p>
      </div>

      {/* Search + Filters */}
      <div className="space-y-3">
        <TimelineSearch />
        <TimelineFilters sourceIds={providers.map((p) => p.id)} />
      </div>

      {/* Stats summary */}
      {stats.total > 0 && (
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span>Total: {stats.total}</span>
          {Object.entries(stats.byType)
            .filter(([, count]) => count > 0)
            .map(([type, count]) => (
              <span key={type}>
                {type.replace(/_/g, ' ')}: {count}
              </span>
            ))}
        </div>
      )}

      {/* Event List */}
      <TimelineList />

      {/* Loading overlay */}
      {loading && entries.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      )}
    </div>
  )
}
