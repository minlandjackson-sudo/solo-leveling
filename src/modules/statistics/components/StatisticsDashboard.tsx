/**
 * SOLO LEVELING - StatisticsDashboard Component
 *
 * Main dashboard layout for the statistics module.
 * Composes filters, summary cards, chart, breakdown, and table.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import { StatisticsFilters } from './StatisticsFilters'
import { StatisticsCard } from './StatisticsCard'
import { StatisticsChart } from './StatisticsChart'
import { CategoryBreakdown } from './CategoryBreakdown'
import { StatisticsTable } from './StatisticsTable'
import { useStatistics } from '../hooks'

export interface StatisticsDashboardProps {
  /** Additional class names */
  className?: string
}

/**
 * Main statistics dashboard.
 */
export const StatisticsDashboard: FC<StatisticsDashboardProps> = ({ className }) => {
  const { queryResult, dashboardSummary, providers, filter } = useStatistics()

  const aggregations = queryResult?.aggregations ?? {}
  const entries = queryResult?.entries ?? []
  const summary = dashboardSummary

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Statistics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your progress across all categories. {providers.length} provider{providers.length !== 1 ? 's' : ''} registered.
        </p>
      </div>

      {/* Filters */}
      <StatisticsFilters sourceIds={providers.map((p) => p.id)} />

      {/* Summary Cards */}
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatisticsCard
            title="Total Entries"
            aggregation={{
              type: 'count',
              value: summary.totalEntries,
              count: summary.totalEntries
            }}
          />
          <StatisticsCard
            title="Active Categories"
            aggregation={{
              type: 'count',
              value: summary.categories.length,
              count: summary.categories.length
            }}
          />
          <StatisticsCard
            title="Top Source"
            aggregation={{
              type: 'sum',
              value: summary.topSources[0]?.totalValue ?? 0,
              label: summary.topSources[0]?.source ?? 'None',
              count: summary.topSources[0]?.count ?? 0
            }}
          />
          <StatisticsCard
            title="Period"
            aggregation={{
              type: 'count',
              value: 0,
              label: `${new Date(summary.period.start).toLocaleDateString()} - ${new Date(summary.period.end).toLocaleDateString()}`,
              count: 0
            }}
          />
        </div>
      )}

      {/* Category Breakdown */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Category Breakdown</h2>
        <CategoryBreakdown aggregations={aggregations} />
      </section>

      {/* Chart */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Trends</h2>
        <StatisticsChart
          series={providers.flatMap((p) => p.getSeries(filter))}
          type="area"
          height={280}
        />
      </section>

      {/* Recent Entries Table */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Recent Entries</h2>
        <StatisticsTable entries={entries.slice(0, 100)} />
      </section>
    </div>
  )
}
