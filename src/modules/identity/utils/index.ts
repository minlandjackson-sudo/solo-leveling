/**
 * SOLO LEVELING - Identity Module Utils Barrel
 *
 * Central export point for all identity-domain pure utilities.
 */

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
  isEntryEmpty
} from './validation'
export type { IdentityEntryErrors } from './validation'

export {
  reorderEntries,
  computeDropIndex,
  moveEntryBetweenSections,
  normalizeOrder
} from './drag-drop'

export {
  normalizeQuery,
  entryMatchesQuery,
  filterSectionByQuery,
  filterSectionsByQuery,
  countMatchingEntries,
  collectAllTags,
  isSectionEmpty,
  sectionEntryCounts
} from './search'

