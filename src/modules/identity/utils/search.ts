/**
 * SOLO LEVELING - Identity Search Utilities
 *
 * Pure functions for filtering identity entries and sections
 * by a search query. Case-insensitive across title, description,
 * and tags.
 */

import type {
  IdentityEntry,
  IdentitySection,
  IdentitySectionId
} from '../types'
import { stripRichText } from './validation'

/**
 * Normalizes a search query for matching.
 *
 * @param query - Raw query
 * @returns Lowercased, trimmed query
 */
export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase()
}

/**
 * Returns whether a single entry matches a search query.
 * Searches title, plain-text description, and tags.
 *
 * @param entry - Entry to test
 * @param normalizedQuery - Pre-normalized query
 * @returns True if the entry matches
 */
export function entryMatchesQuery(
  entry: IdentityEntry,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true

  const haystack = [
    entry.title,
    stripRichText(entry.description),
    ...(entry.tags ?? [])
  ]
    .join(' ')
    .toLowerCase()

  return haystack.includes(normalizedQuery)
}

/**
 * Filters a section's entries by a query.
 * Returns a new section with matching entries (order preserved).
 *
 * @param section - Section to filter
 * @param query - Raw search query
 * @returns Filtered section
 */
export function filterSectionByQuery(
  section: IdentitySection,
  query: string
): IdentitySection {
  const normalized = normalizeQuery(query)
  if (!normalized) return section
  return {
    ...section,
    entries: section.entries.filter((entry) =>
      entryMatchesQuery(entry, normalized)
    )
  }
}

/**
 * Filters a list of sections by a query, dropping sections
 * with no matching entries.
 *
 * @param sections - All sections
 * @param query - Raw search query
 * @returns Sections with matching entries only
 */
export function filterSectionsByQuery(
  sections: IdentitySection[],
  query: string
): IdentitySection[] {
  const normalized = normalizeQuery(query)
  if (!normalized) return sections
  return sections
    .map((section) => filterSectionByQuery(section, query))
    .filter((section) => section.entries.length > 0)
}

/**
 * Returns the total count of matching entries across sections.
 *
 * @param sections - Sections to count
 * @param query - Raw search query
 * @returns Number of matching entries
 */
export function countMatchingEntries(
  sections: IdentitySection[],
  query: string
): number {
  const normalized = normalizeQuery(query)
  if (!normalized) {
    return sections.reduce((sum, s) => sum + s.entries.length, 0)
  }
  return sections.reduce(
    (sum, s) => sum + s.entries.filter((e) => entryMatchesQuery(e, normalized)).length,
    0
  )
}

/**
 * Collects all unique tags across sections, for tag filtering.
 *
 * @param sections - Sections to scan
 * @returns Sorted unique tag list
 */
export function collectAllTags(sections: IdentitySection[]): string[] {
  const tags = new Set<string>()
  for (const section of sections) {
    for (const entry of section.entries) {
      for (const tag of entry.tags ?? []) {
        tags.add(tag.trim().toLowerCase())
      }
    }
  }
  return [...tags].sort()
}

/**
 * Returns whether a section has any entries.
 *
 * @param section - Section to test
 * @returns True if empty
 */
export function isSectionEmpty(section: IdentitySection): boolean {
  return section.entries.length === 0
}

/**
 * Groups section ids by whether they currently have entries.
 * Useful for quick navigation.
 *
 * @param sections - Sections to scan
 * @returns Record mapping section id to entry count
 */
export function sectionEntryCounts(
  sections: IdentitySection[]
): Record<IdentitySectionId, number> {
  const counts = {} as Record<IdentitySectionId, number>
  for (const section of sections) {
    counts[section.id] = section.entries.length
  }
  return counts
}

