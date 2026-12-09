/**
 * SOLO LEVELING - StatisticsTable Component
 *
 * Displays a table of statistic entries.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import type { StatisticEntry } from '../types'
import { STATISTIC_CATEGORY_MAP } from '../constants'

export interface StatisticsTableProps {
  /** Entries to display */
  entries: StatisticEntry[]
  /** Additional class names */
  className?: string
}

/**
 * Table view of statistic entries with category and source info.
 */
export const StatisticsTable: FC<StatisticsTableProps> = ({
  entries,
  className
}) => {
  if (entries.length === 0) {
    return (
      <div className={cn('rounded-lg border border-border bg-card p-8 text-center', className)}>
        <p className="text-sm text-muted-foreground">No entries found.</p>
      </div>
    )
  }

  return (
    <div className={cn('overflow-x-auto rounded-lg border border-border', className)}>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-4 py-2 font-medium text-muted-foreground">Category</th>
            <th className="px-4 py-2 font-medium text-muted-foreground">Label</th>
            <th className="px-4 py-2 font-medium text-muted-foreground">Value</th>
            <th className="px-4 py-2 font-medium text-muted-foreground">Source</th>
            <th className="px-4 py-2 font-medium text-muted-foreground">Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const category = STATISTIC_CATEGORY_MAP[entry.categoryId]
            return (
              <tr key={entry.id} className="border-b border-border/50 hover:bg-muted/30">
                <td className="px-4 py-2">
                  <span
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{
                      color: `hsl(${category?.color ?? '0 0% 65%'})`,
                      backgroundColor: `hsl(${category?.color ?? '0 0% 65%'} / 0.1)`
                    }}
                  >
                    {category?.name ?? entry.categoryId}
                  </span>
                </td>
                <td className="px-4 py-2 text-foreground">{entry.label}</td>
                <td className="px-4 py-2 font-mono text-foreground">
                  {entry.value.toLocaleString()}{entry.unit ? ` ${entry.unit}` : ''}
                </td>
                <td className="px-4 py-2 text-muted-foreground">{entry.source}</td>
                <td className="px-4 py-2 text-muted-foreground">
                  {new Date(entry.timestamp).toLocaleString()}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
