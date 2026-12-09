/**
 * SOLO LEVELING - Statistics Page
 *
 * Main page for the statistics module.
 * Lazy-loaded via React.lazy in the route configuration.
 */

import { useEffect } from 'react'
import { StatisticsDashboard } from '../components'
import { useStatistics } from '../hooks'

/**
 * Statistics page with dashboard, filters, charts, and history.
 */
export function StatisticsPage(): JSX.Element {
  const { refresh, refreshDashboard } = useStatistics()

  useEffect(() => {
    refresh()
    refreshDashboard()
  }, [refresh, refreshDashboard])

  return <StatisticsDashboard />
}
