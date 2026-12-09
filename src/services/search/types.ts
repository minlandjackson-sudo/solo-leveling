/**
 * SOLO LEVELING - Search Provider Interface
 *
 * Defines the extensible provider interface for the global search system.
 * Any module can register a SearchProvider to contribute results to the
 * global search dialog without modifying the core search logic.
 *
 * @example
 * ```ts
 * class NavigationSearchProvider implements SearchProvider {
 *   id = 'navigation'
 *   name = 'Navigation'
 *   priority = 1
 *
 *   getItems() {
 *     return sidebarItems.map(item => ({
 *       id: item.id,
 *       title: item.label,
 *       category: 'navigation',
 *       icon: item.icon,
 *       href: item.path
 *     }))
 *   }
 * }
 * ```
 */

import type { SearchResult, SearchProvider as ISearchProvider } from '@/types/search'

export type { SearchResult }
export type { ISearchProvider }

/**
 * Registry of all registered search providers.
 * Providers register themselves via registerProvider().
 */
export class SearchProviderRegistry {
  private providers: Map<string, ISearchProvider> = new Map()

  /**
   * Registers a new search provider.
   * If a provider with the same id already exists, it is overwritten.
   */
  register(provider: ISearchProvider): void {
    this.providers.set(provider.id, provider)
  }

  /**
   * Unregisters a search provider by id.
   */
  unregister(id: string): void {
    this.providers.delete(id)
  }

  /**
   * Returns all registered providers, sorted by priority.
   */
  getAll(): ISearchProvider[] {
    return Array.from(this.providers.values()).sort(
      (a, b) => (a.priority ?? 100) - (b.priority ?? 100)
    )
  }

  /**
   * Returns a provider by id.
   */
  get(id: string): ISearchProvider | undefined {
    return this.providers.get(id)
  }

  /**
   * Returns the number of registered providers.
   */
  get count(): number {
    return this.providers.size
  }
}

/** Singleton instance */
export const searchProviderRegistry = new SearchProviderRegistry()
