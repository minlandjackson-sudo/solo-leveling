/**
 * SOLO LEVELING - Timeline Page
 *
 * Main page for the timeline module.
 * Lazy-loaded via React.lazy in the route configuration.
 */

import { useEffect } from 'react'
import { TimelineDashboard } from '../components'
import { useTimeline } from '../hooks'

/**
 * Timeline page with chronological event feed, filtering, and search.
 */
export function TimelinePage(): JSX.Element {
  const { loadInitial } = useTimeline()

  useEffect(() => {
    loadInitial()
  }, [loadInitial])

  return <TimelineDashboard />
}
