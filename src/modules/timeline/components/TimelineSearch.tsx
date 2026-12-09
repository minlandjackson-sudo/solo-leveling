/**
 * SOLO LEVELING - TimelineSearch Component
 *
 * Search input for the timeline view.
 */

import type { FC, ChangeEvent } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useTimeline } from '../hooks'

export interface TimelineSearchProps {
  /** Additional class names */
  className?: string
  /** Placeholder text */
  placeholder?: string
}

/**
 * Search input for filtering timeline events by text.
 */
export const TimelineSearch: FC<TimelineSearchProps> = ({
  className,
  placeholder = 'Search timeline...'
}) => {
  const { searchQuery, setSearchQuery } = useTimeline()

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        value={searchQuery}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  )
}
