/**
 * SOLO LEVELING - Collections Search Provider
 *
 * Registers the Collections module as a search provider in the global
 * search system, so collection items appear in the global search dialog.
 *
 * @example
 * ```ts
 * import { searchProviderRegistry } from '@/services/search'
 * import { collectionSearchProvider } from '@/modules/collections/services'
 *
 * searchProviderRegistry.register(collectionSearchProvider)
 * ```
 */

import type { ISearchProvider, SearchResult } from '@/services/search'
import { collectionInventoryService } from './inventory-service'
import { getCollectionCategoryName } from '../constants'

/**
 * Search provider for the Collections module.
 * Contributes collection items to the global search index.
 */
export const collectionSearchProvider: ISearchProvider = {
  id: 'collections',
  name: 'Collections',
  priority: 6,

  getItems(): SearchResult[] {
    const items = collectionInventoryService.getAllItems()
    const unlocks = collectionInventoryService.getUnlocks()

    return items.map((item) => ({
      id: `collection-${item.id}`,
      title: item.name,
      description: `${getCollectionCategoryName(item.category)} · ${
        unlocks.unlockedIds.includes(item.id) || item.defaultUnlocked ? 'Unlocked' : 'Locked'
      } · ${item.description}`,
      category: 'collections',
      icon: item.icon,
      metadata: {
        keywords: [...item.tags, item.category].join(' '),
        itemId: item.id,
        category: item.category,
        unlocked: unlocks.unlockedIds.includes(item.id) || item.defaultUnlocked
      },
      href: '/collections',
      score: 1
    }))
  }
}

