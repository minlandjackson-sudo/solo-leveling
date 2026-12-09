/**
 * SOLO LEVELING - StatisticsCard Component
 *
 * Displays a single statistic value with label and optional trend.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import type { StatisticAggregation } from '../types'

export interface StatisticsCardProps {
  /** Aggregation data to display */
  aggregation: StatisticAggregation
  /** Optional title override */
  title?: string
  /** Additional class names */
  className?: string
}

/**
 * Single statistic card with value, label, and optional trend indicator.
 */
export const StatisticsCard: FC<StatisticsCardProps> = ({
  aggregation,
  title,
  className
}) => {
  const displayValue = aggregation.type === 'trend'
    ? `${aggregation.value >= 0 ? '+' : ''}${aggregation.value.toFixed(1)}${aggregation.unit ?? ''}`
    : `${Math.round(aggregation.value).toLocaleString()}${aggregation.unit ? ` ${aggregation.unit}` : ''}`

  const trendColor = aggregation.type === 'trend'
    ? aggregation.value > 0
      ? 'text-emerald-400'
      : aggregation.value < 0
        ? 'text-red-400'
        : 'text-muted-foreground'
    : 'text-foreground'

  return (
    <div
      className={cn(
        'rounded-lg border border-border bg-card p-4',
        className
      )}
    >
      <p className="text-xs font-medium text-muted-foreground">
        {title ?? aggregation.label ?? aggregation.type}
      </p>
      <p className={cn('mt-1 text-2xl font-bold tabular-nums', trendColor)}>
        {displayValue}
      </p>
      {aggregation.type === 'trend' && aggregation.label && (
        <p className="mt-1 text-xs text-muted-foreground">{aggregation.label}</p>
      )}
    </div>
  )
}
