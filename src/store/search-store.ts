/**
 * SOLO LEVELING - Global Search Store
 *
 * Zustand store managing the global search dialog state.
 * Coordinates query input, results, category filtering, recent searches,
 * keyboard focus, and dialog visibility.
 *
 * The store connects to the search index for query execution.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  DEFAULT_SEARCH_OPTIONS,
  SYSTEM_CATEGORIES,
  type RecentSearch,
  type SearchCategory,
  type SearchCategoryId,
  type SearchInput,
  type SearchResult
} from '@/types/search'
import { searchIndex, searchProviderRegistry } from '@/services/search'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface SearchState {
  /** Whether the search dialog is open */
  isOpen: boolean
  /** Current query string */
  query: string
  /** Current search results */
  results: SearchResult[]
  /** Whether a search is in progress */
  isSearching: boolean
  /** Selected category filter (null = 'all') */
  selectedCategory: SearchCategoryId | null
  /** Available categories (from results + system) */
  categories: SearchCategory[]
  /** Recently performed searches */
  recentSearches: RecentSearch[]
  /** Currently focused item index for keyboard navigation */
  focusedIndex: number
  /** Whether results are focused (for keyboard nav) */
  isResultsFocused: boolean
  /** Error message if search failed */
  error: string | null
}

interface SearchActions {
  /** Open the search dialog */
  open: () => void
  /** Close the search dialog */
  close: () => void
  /** Toggle the search dialog */
  toggle: () => void
  /** Set the query string and trigger search */
  setQuery: (query: string) => void
  /** Execute a search with the current query */
  search: (input?: Partial<SearchInput>) => void
  /** Set the category filter */
  setCategory: (category: SearchCategoryId | null) => void
  /** Add a recent search entry */
  addRecentSearch: (query: string) => void
  /** Remove a recent search entry */
  removeRecentSearch: (id: string) => void
  /** Clear all recent searches */
  clearRecentSearches: () => void
  /** Navigate focus up or down in results */
  navigateFocus: (direction: 'up' | 'down') => void
  /** Reset focus to the first result */
  resetFocus: () => void
  /** Select the currently focused item */
  selectFocused: () => SearchResult | null
  /** Rebuild the search index from registered providers */
  rebuildIndex: () => void
  /** Clear the search results and query */
  clear: () => void
}

export type SearchStore = SearchState & SearchActions

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

/**
 * Collects unique categories from a set of results merged with system categories.
 */
function collectCategories(results: SearchResult[]): SearchCategory[] {
  const seen = new Set<SearchCategoryId>()
  const categories: SearchCategory[] = []

  // Always include "All"
  categories.push(SYSTEM_CATEGORIES[0])
  seen.add('all')

  // Add system categories that appear in results
  for (const sysCat of SYSTEM_CATEGORIES.slice(1)) {
    if (results.some((r) => r.category === sysCat.id)) {
      categories.push(sysCat)
      seen.add(sysCat.id)
    }
  }

  // Add any dynamic categories from results
  for (const result of results) {
    if (!seen.has(result.category)) {
      categories.push({
        id: result.category,
        label: result.category.charAt(0).toUpperCase() + result.category.slice(1),
        order: 99
      })
      seen.add(result.category)
    }
  }

  return categories.sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useSearchStore = create<SearchStore>()(
  persist(
    (set, get) => ({
      // Initial state
      isOpen: false,
      query: '',
      results: [],
      isSearching: false,
      selectedCategory: null,
      categories: [SYSTEM_CATEGORIES[0]],
      recentSearches: [],
      focusedIndex: -1,
      isResultsFocused: false,
      error: null,

      // Actions
      open: () => {
        set({ isOpen: true, query: '', results: [], focusedIndex: -1, isResultsFocused: false, error: null })
      },

      close: () => {
        set({ isOpen: false, query: '', results: [], focusedIndex: -1, isResultsFocused: false, error: null })
      },

      toggle: () => {
        const { isOpen, close, open } = get()
        if (isOpen) close()
        else open()
      },

      setQuery: (query: string) => {
        set({ query })
        get().search()
      },

      search: (input?: Partial<SearchInput>) => {
        const { query, selectedCategory } = get()
        const searchQuery = input?.query ?? query

        if (searchQuery.length < DEFAULT_SEARCH_OPTIONS.minQueryLength) {
          set({ results: [], categories: [SYSTEM_CATEGORIES[0]], isSearching: false, error: null })
          return
        }

        set({ isSearching: true, error: null })

        try {
          const results = searchIndex.search({
            query: searchQuery,
            category: input?.category ?? selectedCategory ?? undefined,
            limit: input?.limit ?? DEFAULT_SEARCH_OPTIONS.maxTotalResults
          })

          const categories = collectCategories(results)

          set({
            results,
            categories,
            isSearching: false,
            focusedIndex: results.length > 0 ? 0 : -1,
            isResultsFocused: true
          })
        } catch (error) {
          set({
            results: [],
            isSearching: false,
            error: error instanceof Error ? error.message : 'Search failed'
          })
        }
      },

      setCategory: (category: SearchCategoryId | null) => {
        set({ selectedCategory: category })
        get().search({ category: category ?? undefined })
      },

      addRecentSearch: (query: string) => {
        if (!query.trim()) return

        const { recentSearches } = get()
        const { maxRecentSearches } = DEFAULT_SEARCH_OPTIONS

        // Remove duplicate if exists
        const filtered = recentSearches.filter((r) => r.query !== query)

        const entry: RecentSearch = {
          id: `recent-${Date.now()}`,
          query: query.trim(),
          timestamp: Date.now()
        }

        set({
          recentSearches: [entry, ...filtered].slice(0, maxRecentSearches)
        })
      },

      removeRecentSearch: (id: string) => {
        set((state) => ({
          recentSearches: state.recentSearches.filter((r) => r.id !== id)
        }))
      },

      clearRecentSearches: () => {
        set({ recentSearches: [] })
      },

      navigateFocus: (direction: 'up' | 'down') => {
        const { results, focusedIndex } = get()
        if (results.length === 0) return

        let newIndex: number
        if (direction === 'down') {
          newIndex = focusedIndex < results.length - 1 ? focusedIndex + 1 : 0
        } else {
          newIndex = focusedIndex > 0 ? focusedIndex - 1 : results.length - 1
        }

        set({ focusedIndex: newIndex, isResultsFocused: true })
      },

      resetFocus: () => {
        set({ focusedIndex: -1, isResultsFocused: false })
      },

      selectFocused: () => {
        const { results, focusedIndex } = get()
        if (focusedIndex < 0 || focusedIndex >= results.length) return null
        return results[focusedIndex]
      },

      rebuildIndex: () => {
        const providers = searchProviderRegistry.getAll()
        searchIndex.rebuild(providers)
      },

      clear: () => {
        set({ query: '', results: [], focusedIndex: -1, isResultsFocused: false, error: null })
      }
    }),
    {
      name: 'solo-leveling-search-store',
      partialize: (state) => ({
        recentSearches: state.recentSearches
      })
    }
  )
)
