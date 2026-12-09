/**
 * SOLO LEVELING - CategoryBreakdown Component
 *
 * Displays a breakdown of statistics by category.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import { STATISTIC_CATEGORIES } from '../constants'
import type { StatisticAggregation } from '../types'

export interface CategoryBreakdownProps {
  /** Aggregations grouped by category */
  aggregations: Record<string, StatisticAggregation[]>
  /** Additional class names */
  className?: string
}

/**
 * Grid of category cards showing key aggregations.
 */
export const CategoryBreakdown: FC<CategoryBreakdownProps> = ({
  aggregations,
  className
}) => {
  const categoryEntries = STATISTIC_CATEGORIES.map((cat) => {
    const aggs = aggregations[cat.id] ?? []
    const sumAgg = aggs.find((a) => a.type === 'sum')
    const countAgg = aggs.find((a) => a.type === 'count')
    const trendAgg = aggs.find((a) => a.type === 'trend')

    return {
      ...cat,
      total: sumAgg?.value ?? 0,
      count: countAgg?.value ?? 0,
      trend: trendAgg?.value ?? 0,
      unit: sumAgg?.unit
    }
  }).filter((c) => c.count > 0)

  if (categoryEntries.length === 0) {
    return (
      <div className={cn('rounded-lg border border-border bg-card p-8 text-center', className)}>
        <p className="text-sm text-muted-foreground">No category data available yet.</p>
      </div>
    )
  }

  return (
    <div className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {categoryEntries.map((cat) => (
        <div
          key={cat.id}
          className="rounded-lg border border-border bg-card p-4"
        >
          <div className="flex items-center gap-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ backgroundColor: `hsl(${cat.color} / 0.15)` }}
            >
              <span className="text-xs font-bold" style={{ color: `hsl(${cat.color})` }}>
                {cat.name.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{cat.name}</p>
              <p className="text-xs text-muted-foreground">{cat.count} entries</p>
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-xl font-bold tabular-nums text-foreground">
              {cat.total.toLocaleString()}
              {cat.unit ? ` ${cat.unit}` : ''}
            </span>
            {cat.trend !== 0 && (
              <span
                className={cn(
                  'text-xs font-medium',
                  cat.trend > 0 ? 'text-emerald-400' : 'text-red-400'
                )}
              >
                {cat.trend > 0 ? '+' : ''}{cat.trend.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
