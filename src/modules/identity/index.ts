/**
 * SOLO LEVELING - Identity Module Barrel
 *
 * Central export point for the entire Identity module.
 * Consumers can import from this barrel or drill into specific
 * sub-modules (e.g., '@/modules/identity/types').
 *
 * @example
 * ```ts
 * // Import everything from the module
 * import { IDENTITY_ROUTES, IDENTITY_SECTIONS, useIdentity } from '@/modules/identity'
 * import type { IdentityEntry, IdentitySectionId } from '@/modules/identity'
 * ```
 */

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------
export {
  IDENTITY_SECTIONS,
  IDENTITY_SECTION_MAP,
  getIdentitySectionTitle,
  getIdentitySectionIcon
} from './constants'
export type { IdentitySectionMeta } from './constants'

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------
export type {
  IdentitySectionId,
  IdentityEntry,
  IdentitySection,
  IdentityDocument,
  IdentityEntryInput,
  IdentityUpdateEvent
} from './types'
export { createEmptyEntry } from './types'

// -----------------------------------------------------------------------------
// Utils
// -----------------------------------------------------------------------------
export {
  IDENTITY_LIMITS,
  isValidTitle,
  isValidDescription,
  isValidTag,
  isValidTags,
  validateIdentityField,
  validateIdentityEntry,
  isIdentityEntryValid,
  sanitizeRichText,
  stripRichText,
  isEntryEmpty,
  reorderEntries,
  computeDropIndex,
  moveEntryBetweenSections,
  normalizeOrder,
  normalizeQuery,
  entryMatchesQuery,
  filterSectionByQuery,
  filterSectionsByQuery,
  countMatchingEntries,
  collectAllTags,
  isSectionEmpty,
  sectionEntryCounts
} from './utils'
export type { IdentityEntryErrors } from './utils'

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
export {
  IdentityService,
  identityService,
  createEmptyDocument
} from './services'

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------
export { useIdentityStore } from './store'
export type { IdentityStore } from './store'

// -----------------------------------------------------------------------------
// Hooks
// -----------------------------------------------------------------------------
export { useIdentity, useIdentitySearch } from './hooks'

// -----------------------------------------------------------------------------
// Components
// -----------------------------------------------------------------------------
export {
  IdentityCard,
  IdentityRichText,
  IdentityDragHandle,
  IdentityEmptyState,
  IdentityEditor,
  IdentitySection as IdentitySectionComponent,
  IdentitySearchBar
} from './components'
export type {
  IdentityCardProps,
  IdentityRichTextProps,
  IdentityDragHandleProps,
  IdentityEmptyStateProps,
  IdentityEditorProps,
  IdentitySectionProps,
  IdentitySearchBarProps
} from './components'

// -----------------------------------------------------------------------------
// Routes
// -----------------------------------------------------------------------------
export { IDENTITY_BASE_PATH, IDENTITY_ROUTES, getIdentityRoutes } from './routes'
export type { RouteConfig } from './routes'
