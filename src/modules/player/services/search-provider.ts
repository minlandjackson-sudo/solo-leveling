/**
 * SOLO LEVELING - Player Search Provider
 *
 * Registers the Player module as a search provider in the global
 * search system, so player profiles, stats, and related items
 * appear in the global search dialog.
 *
 * This demonstrates the extensibility of the search provider
 * registry pattern. Register it in the module init.
 *
 * @example
 * ```ts
 * import { searchProviderRegistry } from '@/services/search'
 * import { playerSearchProvider } from '@/modules/player/services'
 *
 * searchProviderRegistry.register(playerSearchProvider)
 * ```
 */

import type { ISearchProvider, SearchResult } from '@/services/search'
import { PLAYER_RANKS } from '../constants'

/**
 * Search provider for the Player module.
 * Contributes player-related items to the global search index.
 */
export const playerSearchProvider: ISearchProvider = {
  id: 'player',
  name: 'Player',
  priority: 5,

  getItems(): SearchResult[] {
    // Placeholder: will return player profile, stats, and rank items
    const items: SearchResult[] = []

    // Add rank entries so players can search for their rank
    for (const rank of PLAYER_RANKS) {
      items.push({
        id: `player-rank-${rank.id}`,
        title: rank.name,
        description: `Player rank tier (Level ${rank.minLevel}+)`,
        category: 'player',
        icon: 'Trophy',
        metadata: { rankId: rank.id, minLevel: rank.minLevel },
        score: 1
      })
    }

    return items
  }
}
