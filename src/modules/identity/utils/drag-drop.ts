/**
 * SOLO LEVELING - Identity Drag & Drop Utilities
 *
 * Pure helpers for reordering identity entries within a section
 * and moving entries between sections.
 */

import type { IdentityEntry, IdentitySectionId } from '../types'

/**
 * Reorders an array of entries: moves the entry at `fromIndex`
 * to `targetIndex` and re-normalizes the `order` field.
 *
 * @param entries - Current ordered entries
 * @param fromIndex - Current index of the dragged entry
 * @param targetIndex - Target index to move to
 * @returns A new array with updated order values
 */
export function reorderEntries(
  entries: IdentityEntry[],
  fromIndex: number,
  targetIndex: number
): IdentityEntry[] {
  if (
    fromIndex === targetIndex ||
    fromIndex < 0 ||
    targetIndex < 0 ||
    fromIndex >= entries.length ||
    targetIndex >= entries.length
  ) {
    return entries
  }

  const next = [...entries]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(targetIndex, 0, moved)

  // Re-normalize order field
  return next.map((entry, index) => ({
    ...entry,
    order: index
  }))
}

/**
 * Computes the target insertion index for a drag operation using
 * pointer offset within a list item. If the offset is past the
 * midpoint of the item, the entry is inserted after it.
 *
 * @param fromIndex - Original index of the dragged entry
 * @param targetIndex - Index of the item under the pointer
 * @param isAfter - Whether the pointer is past the midpoint
 * @returns The resulting target index
 */
export function computeDropIndex(
  fromIndex: number,
  targetIndex: number,
  isAfter: boolean
): number {
  const adjusted = isAfter ? targetIndex + 1 : targetIndex
  if (fromIndex < adjusted) {
    return adjusted - 1
  }
  return adjusted
}

/**
 * Moves an entry from one section to another, reordering both arrays.
 * Returns `[sourceEntries, targetEntries]` with normalized order.
 *
 * @param source - Source section entries
 * @param target - Target section entries
 * @param entryId - Entry id to move
 * @param newSectionId - Section to move into
 * @returns New source and target entry arrays
 */
export function moveEntryBetweenSections(
  source: IdentityEntry[],
  target: IdentityEntry[],
  entryId: string,
  newSectionId: IdentitySectionId
): [IdentityEntry[], IdentityEntry[]] {
  const entryIndex = source.findIndex((e) => e.id === entryId)
  if (entryIndex === -1) return [source, target]

  const moved = source[entryIndex]
  const nextSource = source.filter((e) => e.id !== entryId)
  const nextTarget = [
    ...target,
    { ...moved, sectionId: newSectionId, order: target.length }
  ]

  return [
    nextSource.map((e, index) => ({ ...e, order: index })),
    nextTarget.map((e, index) => ({ ...e, order: index }))
  ]
}

/**
 * Normalizes the order field of a list of entries to match indices.
 *
 * @param entries - Entries to normalize
 * @returns New array with sequential order values
 */
export function normalizeOrder(entries: IdentityEntry[]): IdentityEntry[] {
  return entries.map((entry, index) => ({
    ...entry,
    order: index
  }))
}

