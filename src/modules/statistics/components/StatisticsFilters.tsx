/**
 * SOLO LEVELING - StatisticsFilters Component
 *
 * Filter controls for the statistics view.
 * Supports category, date range, and source filtering.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import type { StatisticCategoryId } from '../types'
import { useStatistics } from '../hooks'

export interface StatisticsFiltersProps {
  /** Available source IDs */
  sourceIds?: string[]
  /** Additional class names */
  className?: string
}

/**
 * Filter bar for statistics queries.
 */
export const StatisticsFilters: FC<StatisticsFiltersProps> = ({
  sourceIds = [],
  className
}) => {
  const { filter, setCategoryFilter, setDateRange, setSourceFilter, resetFilter, categories } = useStatistics()

  const selectedCategories = filter.categoryIds ?? []

  const handleCategoryToggle = (categoryId: StatisticCategoryId) => {
    const next = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((c) => c !== categoryId)
      : [...selectedCategories, categoryId]
    setCategoryFilter(next.length > 0 ? next : [])
  }

  const handleClear = () => {
    resetFilter()
  }

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    !!filter.startDate ||
    !!filter.endDate ||
    (filter.sourceIds && filter.sourceIds.length > 0)

  return (
    <div className={cn('space-y-3', className)}>
      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const isActive = selectedCategories.includes(cat.id)
          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryToggle(cat.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                isActive
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground'
              )}
              style={isActive ? { borderColor: `hsl(${cat.color})`, color: `hsl(${cat.color})`, backgroundColor: `hsl(${cat.color} / 0.1)` } : undefined}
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
            value={filter.sourceIds ?? []}
            onChange={(e) => {
              const selected = Array.from(e.target.selectedOptions).map((o) => o.value)
              setSourceFilter(selected)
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
            onClick={handleClear}
            className="rounded-md border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
