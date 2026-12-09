/**
 * SOLO LEVELING - useIdentitySearch Hook
 *
 * Composable hook that derives filtered sections from the identity
 * store's search query. Returns filtered sections, the query, and
 * helpers to update the query.
 *
 * @example
 * ```tsx
 * const { sections, query, setQuery, totalMatches } = useIdentitySearch()
 * ```
 */

import { useMemo } from 'react'
import { useIdentityStore } from '../store'
import {
  countMatchingEntries,
  filterSectionsByQuery,
  normalizeQuery
} from '../utils'

export function useIdentitySearch() {
  const document = useIdentityStore((s) => s.document)
  const searchQuery = useIdentityStore((s) => s.searchQuery)
  const setSearchQuery = useIdentityStore((s) => s.setSearchQuery)

  const sections = useMemo(() => document?.sections ?? [], [document])

  // Filtered sections derived from the query
  const filteredSections = useMemo(
    () => filterSectionsByQuery(sections, searchQuery),
    [sections, searchQuery]
  )

  // Total matching entries across all sections
  const totalMatches = useMemo(
    () => countMatchingEntries(sections, searchQuery),
    [sections, searchQuery]
  )

  // Whether a search is currently active
  const isSearching = normalizeQuery(searchQuery).length > 0

  return {
    sections,
    filteredSections,
    searchQuery,
    setSearchQuery,
    totalMatches,
    isSearching,
    hasQuery: isSearching
  }
}

