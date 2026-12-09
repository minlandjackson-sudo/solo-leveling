/**
 * SOLO LEVELING - Sidebar Search Component
 *
 * An animated search input for filtering sidebar navigation items.
 * Collapses to a search icon when the sidebar is collapsed.
 */

import { useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import { useSidebarStore } from '@/store/sidebar-store'

interface SidebarSearchProps {
  /** Placeholder text for the search input */
  placeholder?: string
}

export function SidebarSearch({
  placeholder = 'Search navigation...'
}: SidebarSearchProps) {
  const { collapsed, searchQuery, setSearchQuery } = useSidebarStore()
  const inputRef = useRef<HTMLInputElement>(null)

  // Focus the input when expanded
  useEffect(() => {
    if (!collapsed && inputRef.current) {
      // Only auto-focus if the user is actively searching
      if (searchQuery) {
        inputRef.current.focus()
      }
    }
  }, [collapsed, searchQuery])

  const handleClear = () => {
    setSearchQuery('')
    inputRef.current?.focus()
  }

  return (
    <div className="relative px-3 py-2">
      <div
        className={cn(
          'relative flex items-center rounded-md border border-border/50',
          'bg-secondary/50 transition-colors duration-200',
          'focus-within:border-primary/50 focus-within:bg-secondary',
          'group'
        )}
      >
        <Search
          className={cn(
            'absolute left-2.5 h-4 w-4 text-muted-foreground',
            'transition-colors duration-200',
            'group-focus-within:text-primary'
          )}
        />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={collapsed ? '' : placeholder}
          className={cn(
            'w-full bg-transparent py-2 text-sm text-foreground',
            'placeholder:text-muted-foreground/60',
            'focus:outline-none focus:ring-0',
            collapsed ? 'pl-2.5 pr-2.5 opacity-0' : 'pl-9 pr-8 opacity-100',
            'transition-all duration-200'
          )}
          aria-label="Search navigation"
        />
        <AnimatePresence>
          {searchQuery && !collapsed && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              onClick={handleClear}
              className="absolute right-2 rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-secondary"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}