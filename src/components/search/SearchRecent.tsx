/**
 * SOLO LEVELING - Search Recent Searches Component
 *
 * Displays a list of recent searches below the search input when
 * no query is active. Each entry can be clicked to re-run the search
 * or removed individually.
 */

import { Clock, X, Trash2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { RecentSearch } from '@/types/search'

interface SearchRecentProps {
  /** Recent search entries */
  recentSearches: RecentSearch[]
  /** Callback when a recent search is clicked */
  onSelect: (query: string) => void
  /** Callback to remove a specific recent search */
  onRemove: (id: string) => void
  /** Callback to clear all recent searches */
  onClear: () => void
}

export function SearchRecent({
  recentSearches,
  onSelect,
  onRemove,
  onClear
}: SearchRecentProps) {
  if (recentSearches.length === 0) return null

  return (
    <div className="px-4 pb-2">
      {/* Header */}
      <div className="flex items-center justify-between px-1 py-1.5">
        <div className="flex items-center gap-1.5 text-muted-foreground/60">
          <Clock className="h-3.5 w-3.5" />
          <span className="text-[11px] font-medium uppercase tracking-wider">
            Recent searches
          </span>
        </div>
        <button
          onClick={onClear}
          className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground/40 hover:text-muted-foreground hover:bg-secondary/80"
          aria-label="Clear recent searches"
          title="Clear recent searches"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {/* Recent items */}
      <div className="space-y-0.5">
        {recentSearches.map((search) => (
          <div
            key={search.id}
            className={cn(
              'group flex items-center rounded-md px-2 py-1.5',
              'text-sm text-muted-foreground/80',
              'hover:bg-accent/50 hover:text-accent-foreground',
              'cursor-pointer transition-colors duration-150'
            )}
            onClick={() => onSelect(search.query)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(search.query)
              }
            }}
          >
            <Clock className="mr-2 h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/40" />
            <span className="flex-1 truncate">{search.query}</span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onRemove(search.id)
              }}
              className={cn(
                'ml-2 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded',
                'text-muted-foreground/30 hover:text-muted-foreground hover:bg-secondary/80',
                'opacity-0 group-hover:opacity-100 transition-opacity duration-150'
              )}
              aria-label={`Remove "${search.query}" from recent searches`}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
