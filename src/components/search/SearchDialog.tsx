/**
 * SOLO LEVELING - Global Search Dialog Component
 *
 * Full-screen overlay dialog for the global search system.
 * Features:
 * - Auto-focused search input with instant results
 * - Category filter chips
 * - Recent searches when no query is active
 * - Keyboard navigation (arrow keys, Enter, Escape)
 * - Highlighted result matches
 * - Extensible provider architecture
 */

import { useEffect, useRef, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useSearchStore } from '@/store/search-store'
import { SearchResultItem } from './SearchResultItem'
import { SearchCategoryFilter } from './SearchCategoryFilter'
import { SearchRecent } from './SearchRecent'
import type { SearchResult } from '@/types/search'

// -----------------------------------------------------------------------------
// Keyboard handling
// -----------------------------------------------------------------------------

const KEYBOARD_SHORTCUT = 'k'

/**
 * Global keyboard shortcut listener (⌘K / Ctrl+K).
 */
function useKeyboardShortcut(onOpen: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey
      if (isCmdOrCtrl && e.key === KEYBOARD_SHORTCUT) {
        e.preventDefault()
        e.stopPropagation()
        onOpen()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onOpen])
}

// -----------------------------------------------------------------------------
// Dialog Component
// -----------------------------------------------------------------------------

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 }
}

const dialogVariants = {
  hidden: { opacity: 0, scale: 0.96, y: -20 },
  visible: { opacity: 1, scale: 1, y: 0 }
}

export function SearchDialog() {
  const {
    isOpen,
    query,
    results,
    categories,
    isSearching,
    selectedCategory,
    recentSearches,
    focusedIndex,
    error,
    open,
    close,
    setQuery,
    setCategory,
    search,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    navigateFocus,
    selectFocused,
    clear
  } = useSearchStore()

  const inputRef = useRef<HTMLInputElement>(null)
  const resultsContainerRef = useRef<HTMLDivElement>(null)

  // Register keyboard shortcut
  useKeyboardShortcut(open)

  // Focus input when dialog opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      // Small delay to allow the animation to start
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  // Scroll focused item into view
  useEffect(() => {
    if (focusedIndex >= 0 && resultsContainerRef.current) {
      const items = resultsContainerRef.current.querySelectorAll('[role="option"]')
      if (items[focusedIndex]) {
        items[focusedIndex].scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      }
    }
  }, [focusedIndex])

  // Handle keyboard events within the dialog
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          e.preventDefault()
          close()
          break
        case 'ArrowDown':
          e.preventDefault()
          navigateFocus('down')
          break
        case 'ArrowUp':
          e.preventDefault()
          navigateFocus('up')
          break
        case 'Enter': {
          e.preventDefault()
          const focused = selectFocused()
          if (focused) {
            handleSelect(focused)
          }
          break
        }
      }
    },
    [close, navigateFocus, selectFocused]
  )

  // Handle result selection
  const handleSelect = useCallback(
    (result: SearchResult) => {
      if (query.trim()) {
        addRecentSearch(query)
      }
      clear()
      close()

      // If the result has an href, navigate there
      if (result.href) {
        // In a real app, this would use the router
        console.info('[Search] Navigate to:', result.href)
      }
    },
    [query, addRecentSearch, clear, close]
  )

  // Handle recent search selection
  const handleRecentSelect = useCallback(
    (recentQuery: string) => {
      setQuery(recentQuery)
      search({ query: recentQuery })
      inputRef.current?.focus()
    },
    [setQuery, search]
  )

  // If dialog is closed, only render the invisible shortcut listener
  if (!isOpen) {
    return null
  }

  const hasResults = results.length > 0
  const hasRecent = recentSearches.length > 0 && query.length === 0

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="search-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 backdrop-blur-sm pt-[15vh]"
          onClick={(e) => {
            // Close if clicking the overlay (not the dialog)
            if (e.target === e.currentTarget) close()
          }}
        >
          <motion.div
            key="search-dialog"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={cn(
              'flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border/40',
              'bg-background/95 backdrop-blur-xl shadow-2xl'
            )}
            role="dialog"
            aria-label="Search"
            aria-modal="true"
            onKeyDown={handleKeyDown}
          >
            {/* Search Input */}
            <div className="flex items-center border-b border-border/30 px-4">
              <Search className="mr-3 h-4 w-4 flex-shrink-0 text-muted-foreground/50" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search commands, settings, files..."
                className={cn(
                  'flex-1 bg-transparent py-3.5 text-sm text-foreground',
                  'placeholder:text-muted-foreground/40',
                  'focus:outline-none focus:ring-0'
                )}
                aria-label="Search input"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button
                  onClick={() => clear()}
                  className="ml-2 flex h-6 w-6 items-center justify-center rounded text-muted-foreground/50 hover:text-foreground hover:bg-secondary/80"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <kbd className="ml-2 flex-shrink-0 rounded border border-border/30 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground/40">
                ESC
              </kbd>
            </div>

            {/* Category Filters */}
            <SearchCategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelect={setCategory}
            />

            {/* Results */}
            <div
              ref={resultsContainerRef}
              className="max-h-[50vh] overflow-y-auto px-2 pb-2"
            >
              {/* Loading state */}
              {isSearching && (
                <div className="flex items-center justify-center py-8">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                </div>
              )}

              {/* Error state */}
              {error && !isSearching && (
                <div className="px-3 py-6 text-center">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              {/* Results */}
              {hasResults && !isSearching && (
                <div className="space-y-0.5 py-1" role="listbox" aria-label="Search results">
                  {results.map((result, index) => (
                    <SearchResultItem
                      key={result.id}
                      result={result}
                      isFocused={focusedIndex === index}
                      onSelect={handleSelect}
                      onHover={() => {
                        // Update focus on hover for mouse users
                        useSearchStore.setState({ focusedIndex: index })
                      }}
                    />
                  ))}
                </div>
              )}

              {/* No results */}
              {!hasResults && !isSearching && query.length > 0 && !error && (
                <div className="px-3 py-8 text-center">
                  <p className="text-sm text-muted-foreground/60">
                    No results for "<span className="font-medium text-foreground/80">{query}</span>"
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground/40">
                    Try a different search term or browse categories
                  </p>
                </div>
              )}

              {/* Recent searches (shown when no query) */}
              {hasRecent && !query && (
                <SearchRecent
                  recentSearches={recentSearches}
                  onSelect={handleRecentSelect}
                  onRemove={removeRecentSearch}
                  onClear={clearRecentSearches}
                />
              )}
            </div>

            {/* Footer tips */}
            <div className="flex items-center gap-4 border-t border-border/30 px-4 py-2">
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/40">
                <kbd className="rounded border border-border/30 px-1 py-0.5 font-medium">↑↓</kbd>
                <span>Navigate</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/40">
                <kbd className="rounded border border-border/30 px-1 py-0.5 font-medium">↵</kbd>
                <span>Select</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/40">
                <kbd className="rounded border border-border/30 px-1 py-0.5 font-medium">Esc</kbd>
                <span>Close</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
