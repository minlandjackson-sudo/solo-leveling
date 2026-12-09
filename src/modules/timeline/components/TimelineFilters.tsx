/**
 * SOLO LEVELING - TimelineFilters Component
 *
 * Filter controls for the timeline view.
 * Supports category/type filtering and date range selection.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import type { TimelineEventType } from '../types'
import { useTimeline } from '../hooks'

export interface TimelineFiltersProps {
  /** Available source IDs */
  sourceIds?: string[]
  /** Additional class names */
  className?: string
}

/**
 * Filter bar for timeline queries.
 */
export const TimelineFilters: FC<TimelineFiltersProps> = ({
  sourceIds = [],
  className
}) => {
  const { filter, setTypeFilter, setDateRange, resetFilters, categories } = useTimeline()

  const selectedTypes = filter.types ?? []

  const handleTypeToggle = (type: TimelineEventType) => {
    const next = selectedTypes.includes(type)
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type]
    setTypeFilter(next)
  }

  const hasActiveFilters =
    selectedTypes.length > 0 ||
    !!filter.startDate ||
    !!filter.endDate ||
    (filter.sources && filter.sources.length > 0)

  return (
    <div className={cn('space-y-3', className)}>
      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const isActive = selectedTypes.includes(cat.id)
          return (
            <button
              key={cat.id}
              onClick={() => handleTypeToggle(cat.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                isActive
                  ? 'border-current'
                  : 'border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground'
              )}
              style={
                isActive
                  ? {
                      color: `hsl(${cat.color})`,
                      borderColor: `hsl(${cat.color})`,
                      backgroundColor: `hsl(${cat.color} / 0.1)`
                    }
                  : undefined
              }
            >
              {cat.name}
            </button>
          )
        })}
      </div>

      {/* Date range + source + clear */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="date"
          value={filter.startDate ?? ''}
          onChange={(e) => setDateRange(e.target.value || undefined, filter.endDate)}
          className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
          placeholder="Start date"
        />
        <span className="text-xs text-muted-foreground">to</span>
        <input
          type="date"
          value={filter.endDate ?? ''}
          onChange={(e) => setDateRange(filter.startDate, e.target.value || undefined)}
          className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
          placeholder="End date"
        />

        {sourceIds.length > 0 && (
          <select
            multiple
            value={filter.sources ?? []}
            onChange={(e) => {
              const selected = Array.from(e.target.selectedOptions).map((o) => o.value)
              useTimeline.getState().setSourceFilter(selected)
            }}
            className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
          >
            {sourceIds.map((id) => (
              <option key={id} value={id}>{id}</option>
            ))}
          </select>
        )}

        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="rounded-md border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
