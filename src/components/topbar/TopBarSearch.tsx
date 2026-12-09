/**
 * SOLO LEVELING - Top Bar Global Search Component
 *
 * A compact global search input for the top bar.
 * Supports keyboard shortcut (⌘K) to focus.
 */

import { useRef, useEffect, useState } from 'react'
import { Search, X, Command } from 'lucide-react'
import { cn } from '@/utils/cn'

interface TopBarSearchProps {
  /** Current search value */
  value?: string
  /** Callback when search value changes */
  onChange?: (value: string) => void
  /** Callback when search is submitted */
  onSubmit?: (value: string) => void
  /** Placeholder text */
  placeholder?: string
  /** Whether the search is expanded */
  isExpanded?: boolean
  /** Callback when focus state changes */
  onFocusChange?: (focused: boolean) => void
}

export function TopBarSearch({
  value = '',
  onChange,
  onSubmit,
  placeholder = 'Search...',
  isExpanded = false,
  onFocusChange
}: TopBarSearchProps) {
  const [focused, setFocused] = useState(false)
  const [localValue, setLocalValue] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)
  const isActive = focused || isExpanded || localValue.length > 0

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalValue(e.target.value)
    onChange?.(e.target.value)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit?.(localValue)
  }

  const handleClear = () => {
    setLocalValue('')
    onChange?.('')
    inputRef.current?.focus()
  }

  const handleFocus = () => {
    setFocused(true)
    onFocusChange?.(true)
  }

  const handleBlur = () => {
    setFocused(false)
    onFocusChange?.(false)
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div
        className={cn(
          'flex items-center rounded-md border transition-all duration-200',
          isActive
            ? 'w-64 border-primary/40 bg-secondary'
            : 'w-48 border-transparent bg-secondary/50 hover:bg-secondary hover:border-border/50'
        )}
      >
        <Search
          className={cn(
            'ml-2 h-4 w-4 flex-shrink-0 transition-colors duration-200',
            isActive ? 'text-primary' : 'text-muted-foreground/50'
          )}
        />
        <input
          ref={inputRef}
          type="text"
          value={localValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={isActive ? placeholder : ''}
          className={cn(
            'w-full bg-transparent px-2 py-1.5 text-xs text-foreground',
            'placeholder:text-muted-foreground/40',
            'focus:outline-none focus:ring-0'
          )}
          aria-label="Search"
        />
        {localValue && (
          <button
            type="button"
            onClick={handleClear}
            className="mr-1 flex h-5 w-5 items-center justify-center rounded text-muted-foreground/50 hover:text-foreground hover:bg-secondary"
            aria-label="Clear search"
          >
            <X className="h-3 w-3" />
          </button>
        )}
        {!isActive && (
          <kbd className="mr-2 hidden items-center gap-0.5 rounded border border-border/40 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground/40 sm:flex">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        )}
      </div>
    </form>
  )
}