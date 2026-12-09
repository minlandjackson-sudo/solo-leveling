/**
 * SOLO LEVELING - TimelineList Component
 *
 * Infinite-scrolling list of timeline events.
 * Uses IntersectionObserver to load more events when the sentinel
 * element enters the viewport.
 */

import { useEffect, useRef, useCallback } from 'react'
import type { FC } from 'react'
import type { TimelineEvent } from '../types'
import { cn } from '@/utils/cn'
import { TimelineEventCard } from './TimelineEventCard'
import { useTimeline } from '../hooks'
import { Loader2 } from 'lucide-react'

export interface TimelineListProps {
  /** Additional class names */
  className?: string
  /** Render function for each event */
  renderEvent?: (event: TimelineEvent, index: number) => JSX.Element
}

/**
 * Infinite-scrolling timeline event list.
 */
export const TimelineList: FC<TimelineListProps> = ({
  className,
  renderEvent
}) => {
  const { entries, hasMore, loading, loadMore } = useTimeline()
  const sentinelRef = useRef<HTMLDivElement>(null)

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries
      if (entry.isIntersecting && hasMore && !loading) {
        loadMore()
      }
    },
    [hasMore, loading, loadMore]
  )

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: '100px',
      threshold: 0
    })

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [handleIntersect])

  if (entries.length === 0 && !loading) {
    return (
      <div className={cn('rounded-lg border border-border bg-card p-8 text-center', className)}>
        <p className="text-sm text-muted-foreground">No timeline events found.</p>
      </div>
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      {entries.map((event, index) => (
        <div key={event.id}>
          {renderEvent ? (
            renderEvent(event, index)
          ) : (
            <TimelineEventCard event={event} />
          )}
        </div>
      ))}

      {/* Sentinel for infinite scroll */}
      <div ref={sentinelRef} className="flex h-8 items-center justify-center">
        {loading && (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        )}
        {!hasMore && entries.length > 0 && (
          <p className="text-xs text-muted-foreground">No more events</p>
        )}
      </div>
    </div>
  )
}
