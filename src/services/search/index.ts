/**
 * SOLO LEVELING - Search Service Barrel Exports
 *
 * Central export point for the global search system's services layer.
 * Provides the search index, provider registry, and types.
 *
 * @example
 * ```ts
 * import { searchIndex, searchProviderRegistry } from '@/services/search'
 * import type { ISearchProvider } from '@/services/search'
 * ```
 */

export { SearchIndex, searchIndex } from './search-index'
export { SearchProviderRegistry, searchProviderRegistry } from './types'
export type { ISearchProvider, SearchResult } from './types'
