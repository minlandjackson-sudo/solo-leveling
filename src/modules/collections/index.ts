/**
 * SOLO LEVELING - Collections Module Barrel
 *
 * Central export point for the entire Collections module.
 * Consumers can import from this barrel or drill into specific
 * sub-modules (e.g., '@/modules/collections/types').
 *
 * @example
 * ```ts
 * import { useCollections, collectionInventoryService, COLLECTIONS_ROUTES } from '@/modules/collections'
 * import type { CollectionItem } from '@/modules/collections'
 * ```
 */

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------
export {
  COLLECTION_CATEGORIES,
  COLLECTION_CATEGORY_MAP,
  getCollectionCategoryName,
  getCollectionCategoryIcon,
  COLLECTION_RARITIES,
  COLLECTION_RARITY_MAP,
  COLLECTION_STATUS_LABELS,
  COLLECTION_SORT_LABELS,
  DEFAULT_COLLECTION_ITEMS
} from './constants'

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------
export type {
  CollectionCategoryId,
  CollectionCategory,
  CollectionRarity,
  CollectionRarityInfo,
  CollectionStatus,
  CollectionSortKey,
  CollectionItem,
  CollectionUnlocks,
  CollectionFavorites,
  CollectionProgress,
  CollectionState,
  CollectionUpdateEvent
} from './types'

// -----------------------------------------------------------------------------
// Utils
// -----------------------------------------------------------------------------
export {
  normalizeQuery,
  itemMatchesQuery,
  isItemUnlocked,
  isItemFavorite,
  canUnlockItem,
  filterItems,
  sortItems
} from './utils'

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
export {
  CollectionInventoryService,
  collectionInventoryService,
  InventoryServiceError,
  CollectionItemNotFoundError,
  CollectionItemLockedError,
  collectionSearchProvider
} from './services'

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------
export { useCollectionsStore } from './store'
export type { CollectionsStore } from './store'

// -----------------------------------------------------------------------------
// Hooks
// -----------------------------------------------------------------------------
export {
  useCollections,
  useCollectionUnlockState,
  useCollectionFavoriteState
} from './hooks'

// -----------------------------------------------------------------------------
// Components
// -----------------------------------------------------------------------------
export {
  getCollectionIcon,
  COLLECTION_ICONS,
  FALLBACK_ICON,
  CollectionCard,
  CollectionToolbar,
  CollectionCategorySection,
  CollectionsOverview,
  CollectionGrid,
  CollectionEmptyState
} from './components'
export type {
  CollectionCardProps,
  CollectionToolbarProps,
  CollectionCategorySectionProps,
  CollectionsOverviewProps,
  CollectionGridProps,
  CollectionEmptyStateProps
} from './components'

// -----------------------------------------------------------------------------
// Pages
// -----------------------------------------------------------------------------
export { CollectionsPage } from './pages'

// -----------------------------------------------------------------------------
// Routes
// -----------------------------------------------------------------------------
export { COLLECTIONS_BASE_PATH, COLLECTIONS_ROUTES, getCollectionsRoutes } from './routes'
export type { RouteConfig } from './routes'