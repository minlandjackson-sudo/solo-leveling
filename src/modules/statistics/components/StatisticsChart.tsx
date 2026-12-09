/**
 * SOLO LEVELING - StatisticsChart Component
 *
 * Chart wrapper using recharts.
 * Accepts chart-ready data points and renders a line/bar/area chart.
 */

import type { FC } from 'react'
import { cn } from '@/utils/cn'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import type { StatisticSeries } from '../types'

export interface StatisticsChartProps {
  /** Data series to display */
  series: StatisticSeries[]
  /** Chart type */
  type?: 'line' | 'bar' | 'area'
  /** Additional class names */
  className?: string
  /** Chart height */
  height?: number
  /** Whether to show the legend */
  showLegend?: boolean
  /** Whether to show the grid */
  showGrid?: boolean
}

/**
 * Recharts wrapper for statistics time-series data.
 */
export const StatisticsChart: FC<StatisticsChartProps> = ({
  series,
  type = 'line',
  className,
  height = 300,
  showLegend = true,
  showGrid = true
}) => {
  if (!series.length || series.every((s) => s.dataPoints.length === 0)) {
    return (
      <div className={cn('flex items-center justify-center rounded-lg border border-border bg-card p-8', className)}>
        <p className="text-sm text-muted-foreground">No data available for the selected filters.</p>
      </div>
    )
  }

  const chartData = mergeSeriesToChartData(series)

  const ChartComponent = type === 'bar' ? BarChart : type === 'area' ? AreaChart : LineChart

  const renderShape = (seriesItem: StatisticSeries) => {
    const color = seriesItem.color ?? 'hsl(var(--primary))'
    const commonProps = {
      dataKey: seriesItem.id,
      stroke: color,
      fill: color,
      name: seriesItem.name
    }

    if (type === 'bar') {
      return <Bar key={seriesItem.id} {...commonProps} fillOpacity={0.6} />
    }
    if (type === 'area') {
      return <Area key={seriesItem.id} {...commonProps} fillOpacity={0.2} strokeWidth={2} />
    }
    return <Line key={seriesItem.id} {...commonProps} type="monotone" strokeWidth={2} dot={false} />
  }

  return (
    <div className={cn('w-full', className)}>
      <ResponsiveContainer width="100%" height={height}>
        <ChartComponent data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />}
          <XAxis
            dataKey="timestamp"
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            stroke="hsl(var(--border))"
            tickFormatter={(value) => {
              const date = new Date(value)
              return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            stroke="hsl(var(--border))"
            width={40}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '0.5rem',
              color: 'hsl(var(--foreground))'
            }}
            labelFormatter={(value) => new Date(value).toLocaleString()}
          />
          {showLegend && <Legend />}
          {series.map((s) => renderShape(s))}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  )
}

/**
 * Merges multiple series into a single chart dataset keyed by timestamp.
 */
type ChartRow = { timestamp: string } & Record<string, string | number>

function mergeSeriesToChartData(series: StatisticSeries[]): ChartRow[] {
  const map = new Map<string, ChartRow>()

  for (const s of series) {
    for (const point of s.dataPoints) {
      const existing: ChartRow = map.get(point.timestamp) ?? { timestamp: point.timestamp }
      existing[s.id] = point.value
      map.set(point.timestamp, existing)
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  )
}
