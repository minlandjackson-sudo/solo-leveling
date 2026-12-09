/**
 * SOLO LEVELING - Search Index
 *
 * In-memory search index that stores tokenized entries and provides
 * instant search with category filtering and highlight position calculation.
 *
 * Architecture:
 * - Entries are stored as IndexEntry with pre-computed tokens
 * - Search normalizes the query and matches against tokens
 * - Results include SearchMatch[] for highlight rendering
 * - Category filtering is applied post-match
 * - The index is rebuilt when providers change
 */

import {
  DEFAULT_SEARCH_OPTIONS,
  type IndexEntry,
  type SearchInput,
  type SearchMatch,
  type SearchOptions,
  type SearchResult
} from '@/types/search'
import type { ISearchProvider } from './types'

// -----------------------------------------------------------------------------
// Tokenization
// -----------------------------------------------------------------------------

/**
 * Normalizes text for search matching.
 * Lowercases, removes diacritics, and splits on non-alphanumeric characters.
 */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
}

/**
 * Splits text into searchable tokens.
 */
function tokenize(text: string): string[] {
  const normalized = normalize(text)
  return normalized
    .split(/[^a-zA-Z0-9]+/)
    .filter((t) => t.length > 0)
}

// -----------------------------------------------------------------------------
// Match Detection
// -----------------------------------------------------------------------------

/**
 * Finds all matches of the query in a text field and returns their positions.
 * Returns empty array if no matches.
 */
function findMatches(text: string, query: string, field: string): SearchMatch[] {
  const normalizedText = normalize(text)
  const normalizedQuery = normalize(query)

  if (normalizedQuery.length === 0) return []

  const matches: SearchMatch[] = []
  let startIndex = 0

  while (startIndex < normalizedText.length) {
    const matchIndex = normalizedText.indexOf(normalizedQuery, startIndex)
    if (matchIndex === -1) break

    matches.push({
      field,
      start: matchIndex,
      end: matchIndex + normalizedQuery.length,
      text: text.slice(matchIndex, matchIndex + normalizedQuery.length)
    })

    startIndex = matchIndex + 1
  }

  return matches
}

// -----------------------------------------------------------------------------
// Scoring
// -----------------------------------------------------------------------------

/**
 * Calculates a relevance score for a result given the query.
 * Higher score = more relevant.
 * - Prefix match in title: +100
 * - Substring match in title: +50
 * - Match in description: +10
 * - Exact token match: +25
 */
function calculateScore(entry: IndexEntry, query: string): number {
  const normalizedQuery = normalize(query)
  let score = 0

  // Title prefix match (highest priority)
  const normalizedTitle = normalize(entry.result.title)
  if (normalizedTitle.startsWith(normalizedQuery)) {
    score += 100
  } else if (normalizedTitle.includes(normalizedQuery)) {
    score += 50
  }

  // Description match
  if (entry.result.description) {
    const normalizedDesc = normalize(entry.result.description)
    if (normalizedDesc.includes(normalizedQuery)) {
      score += 10
    }
  }

  // Token-level match
  for (const token of entry.tokens) {
    if (token.startsWith(normalizedQuery)) {
      score += 25
      break
    }
  }

  // Boost if the result already has a score
  if (entry.result.score) {
    score += entry.result.score
  }

  return score
}

// -----------------------------------------------------------------------------
// Search Index
// -----------------------------------------------------------------------------

/**
 * In-memory search index.
 * Rebuild by calling rebuild() when providers change.
 */
export class SearchIndex {
  private entries: IndexEntry[] = []
  private options: SearchOptions

  constructor(options: Partial<SearchOptions> = {}) {
    this.options = { ...DEFAULT_SEARCH_OPTIONS, ...options }
  }

  /**
   * Rebuilds the index from an array of providers.
   * Call this when providers are registered/unregistered.
   */
  rebuild(providers: ISearchProvider[]): void {
    const results: SearchResult[] = []

    for (const provider of providers) {
      try {
        const items = provider.getItems()
        results.push(...items)
      } catch (error) {
        console.error(`[SearchIndex] Provider '${provider.id}' failed:`, error)
      }
    }

    this.entries = results.map((result) => ({
      result,
      tokens: this.collectTokens(result),
      searchableText: this.buildSearchableText(result)
    }))
  }

  /**
   * Collects all searchable tokens from a result.
   */
  private collectTokens(result: SearchResult): string[] {
    const texts = [result.title]
    if (result.description) texts.push(result.description)
    if (result.metadata?.keywords) {
      texts.push(String(result.metadata.keywords))
    }
    return tokenize(texts.join(' '))
  }

  /**
   * Builds a single searchable text string from all result fields.
   */
  private buildSearchableText(result: SearchResult): string {
    const parts = [result.title]
    if (result.description) parts.push(result.description)
    return parts.join(' ')
  }

  /**
   * Performs an instant search against the index.
   * Returns results sorted by relevance score, capped by options.
   */
  search(input: SearchInput): SearchResult[] {
    const { query, category, limit = this.options.maxTotalResults } = input
    const normalizedQuery = normalize(query)

    // Return empty for empty queries
    if (normalizedQuery.length < this.options.minQueryLength) {
      return []
    }

    // Score and filter all entries
    const scored: Array<{ result: SearchResult; score: number }> = []

    for (const entry of this.entries) {
      // Apply category filter
      if (category && category !== 'all' && entry.result.category !== category) {
        continue
      }

      // Check if any token matches
      const hasMatch = entry.tokens.some((token) =>
        token.startsWith(normalizedQuery)
      ) || normalize(entry.result.title).includes(normalizedQuery)

      if (!hasMatch) continue

      // Calculate score
      const score = calculateScore(entry, query)

      // Find match positions for highlighting
      const matches: SearchMatch[] = [
        ...findMatches(entry.result.title, query, 'title'),
        ...(entry.result.description
          ? findMatches(entry.result.description, query, 'description')
          : [])
      ]

      scored.push({
        result: {
          ...entry.result,
          matches,
          score
        },
        score
      })
    }

    // Sort by score descending, then by category priority
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return (a.result.category ?? '').localeCompare(b.result.category ?? '')
    })

    // Cap results
    const capped = scored.slice(0, limit)

    // Deduplicate by id (keep highest score)
    const seen = new Set<string>()
    const deduped: SearchResult[] = []
    for (const item of capped) {
      if (!seen.has(item.result.id)) {
        seen.add(item.result.id)
        deduped.push(item.result)
      }
    }

    return deduped
  }

  /**
   * Returns the total number of indexed entries.
   */
  get size(): number {
    return this.entries.length
  }

  /**
   * Updates the search options.
   */
  setOptions(options: Partial<SearchOptions>): void {
    this.options = { ...this.options, ...options }
  }

  /**
   * Clears all entries from the index.
   */
  clear(): void {
    this.entries = []
  }
}

/** Singleton instance */
export const searchIndex = new SearchIndex()
