/**
 * SOLO LEVELING - IdentitySearchBar Component
 *
 * Search bar for filtering identity entries across all sections.
 * Debounced input with clear button and match count indicator.
 */

import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface IdentitySearchBarProps {
  /** Current search query */
  value: string
  /** Called when the query changes */
  onChange: (query: string) => void
  /** Total number of matches across all sections */
  matchCount?: number
  /** Whether a search is currently active */
  isSearching?: boolean
  /** Additional CSS classes */
  className?: string
  /** Placeholder text */
  placeholder?: string
}

export function IdentitySearchBar({
  value,
  onChange,
  matchCount,
  isSearching = false,
  className,
  placeholder = 'Search identity entries...'
}: IdentitySearchBarProps) {
  const [localValue, setLocalValue] = useState(value)

  // Sync external value changes
  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleClear = (): void => {
    setLocalValue('')
    onChange('')
  }

  return (
    <div className={cn('relative', className)}>
      <Search
        className={cn(
          'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2',
          isSearching ? 'text-primary' : 'text-muted-foreground/40'
        )}
      />
      <input
        type="text"
        value={localValue}
        onChange={(e) => {
          setLocalValue(e.target.value)
          onChange(e.target.value)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') handleClear()
        }}
        placeholder={placeholder}
        className={cn(
          'h-9 w-full rounded-lg border border-border/40 bg-secondary/40 pl-9 pr-20 text-xs text-foreground',
          'placeholder:text-muted-foreground/40',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary/40',
          'transition-colors duration-200'
        )}
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
        {isSearching && (
          <span className="text-[10px] font-medium text-muted-foreground/60">
            {matchCount ?? 0} match{matchCount !== 1 ? 'es' : ''}
          </span>
        )}
        {localValue && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className={cn(
              'flex h-5 w-5 items-center justify-center rounded text-muted-foreground/40',
              'hover:text-foreground hover:bg-secondary/70',
              'transition-colors duration-150'
            )}
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  )
}
