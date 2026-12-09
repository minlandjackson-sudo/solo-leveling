/**
 * SOLO LEVELING - Global Search System Types
 *
 * Type definitions for the extensible global search framework.
 * Provides the foundation for search providers, indexing, and results.
 */

import type { ID } from './index'

// -----------------------------------------------------------------------------
// Search Identity
// -----------------------------------------------------------------------------

/** Unique identifier for a searchable item */
export type SearchItemId = ID

/** Category label used to group and filter search results */
export type SearchCategoryId = string

// -----------------------------------------------------------------------------
// Search Match (Highlight positions)
// -----------------------------------------------------------------------------

/** A single match within a text field, used for highlight rendering */
export interface SearchMatch {
  /** The field this match belongs to (e.g. 'title', 'description', 'path') */
  field: string
  /** Start index of the match in the original text */
  start: number
  /** End index of the match in the original text */
  end: number
  /** The matched text (for display) */
  text: string
}

// -----------------------------------------------------------------------------
// Search Category
// -----------------------------------------------------------------------------

/** A category that results can be grouped/filtered by */
export interface SearchCategory {
  /** Unique category identifier */
  id: SearchCategoryId
  /** Display label (e.g. "Navigation", "Settings", "Commands") */
  label: string
  /** Optional icon name for the category chip */
  icon?: string
  /** Priority order (lower = higher) */
  order?: number
}

/** Built-in system categories */
export const SYSTEM_CATEGORIES: SearchCategory[] = [
  { id: 'all', label: 'All', order: 0 },
  { id: 'navigation', label: 'Navigation', icon: 'Navigation', order: 1 },
  { id: 'commands', label: 'Commands', icon: 'Terminal', order: 2 },
  { id: 'settings', label: 'Settings', icon: 'Settings', order: 3 },
  { id: 'files', label: 'Files', icon: 'File', order: 4 },
  { id: 'recent', label: 'Recent', icon: 'Clock', order: 5 }
]

// -----------------------------------------------------------------------------
// Search Result
// -----------------------------------------------------------------------------

/** A single search result item */
export interface SearchResult {
  /** Unique identifier */
  id: SearchItemId
  /** Primary title text */
  title: string
  /** Optional description/subtitle */
  description?: string
  /** Category this result belongs to */
  category: SearchCategoryId
  /** Optional icon name */
  icon?: string
  /** Array of match positions for highlighting */
  matches?: SearchMatch[]
  /** Arbitrary metadata carried with the result */
  metadata?: Record<string, unknown>
  /** Priority score for sorting (higher = more relevant) */
  score?: number
  /** URL/path for navigation results */
  href?: string
  /** Keyboard shortcut hint */
  shortcut?: string
}

// -----------------------------------------------------------------------------
// Search Input
// -----------------------------------------------------------------------------

/** Parameters for a search query */
export interface SearchInput {
  /** The raw query string */
  query: string
  /** Optional category filter (omit or 'all' for no filter) */
  category?: SearchCategoryId
  /** Maximum number of results to return */
  limit?: number
}

// -----------------------------------------------------------------------------
// Search Provider
// -----------------------------------------------------------------------------

/** A provider that registers searchable items into the index */
export interface SearchProvider {
  /** Unique provider identifier */
  id: string
  /** Human-readable provider name */
  name: string
  /** Priority order (lower = searched first) */
  priority?: number
  /** Returns searchable items for this provider */
  getItems: () => SearchResult[]
}

// -----------------------------------------------------------------------------
// Search Options
// -----------------------------------------------------------------------------

/** Configuration for the search system */
export interface SearchOptions {
  /** Minimum query length before search triggers */
  minQueryLength: number
  /** Maximum number of results per category */
  maxResultsPerCategory: number
  /** Maximum total results */
  maxTotalResults: number
  /** Maximum recent searches to store */
  maxRecentSearches: number
  /** Whether to enable fuzzy matching */
  fuzzyMatching: boolean
  /** Case sensitivity */
  caseSensitive: boolean
}

/** Default search options */
export const DEFAULT_SEARCH_OPTIONS: SearchOptions = {
  minQueryLength: 1,
  maxResultsPerCategory: 10,
  maxTotalResults: 50,
  maxRecentSearches: 10,
  fuzzyMatching: false,
  caseSensitive: false
}

// -----------------------------------------------------------------------------
// Recent Search
// -----------------------------------------------------------------------------

/** A saved recent search entry */
export interface RecentSearch {
  /** Unique identifier */
  id: SearchItemId
  /** The query text */
  query: string
  /** Timestamp when the search was performed */
  timestamp: number
  /** Optional category filter used */
  category?: SearchCategoryId
}

// -----------------------------------------------------------------------------
// Search Index
// -----------------------------------------------------------------------------

/** Entry stored in the search index */
export interface IndexEntry {
  /** The original result data */
  result: SearchResult
  /** Normalized tokens for matching */
  tokens: string[]
  /** All searchable text concatenated for matching */
  searchableText: string
}

// -----------------------------------------------------------------------------
// Keyboard Navigation
// -----------------------------------------------------------------------------

/** Direction for keyboard navigation */
export type NavigationDirection = 'up' | 'down'

/** Reference to a focused item in the results list */
export interface FocusedItem {
  /** Index in the flat results array */
  index: number
  /** The result being focused */
  result: SearchResult
}
