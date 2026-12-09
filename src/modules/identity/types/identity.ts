/**
 * SOLO LEVELING - Identity Domain Types
 *
 * Core types for the Identity module: self-definition sections,
 * entries (cards), and the overall identity document state.
 */

import type { ComponentType } from 'react'
import type { ID, ISODateString } from '@/types'

// -----------------------------------------------------------------------------
// Section IDs
// -----------------------------------------------------------------------------

/** Predefined identity section identifiers */
export type IdentitySectionId =
  | 'core-values'
  | 'principles'
  | 'strengths'
  | 'weaknesses'
  | 'skills'
  | 'passions'
  | 'purpose'
  | 'personal-rules'
  | 'ideal-future-self'
  | 'anti-identity'
  | 'identity-statements'

// -----------------------------------------------------------------------------
// Identity Entry
// -----------------------------------------------------------------------------

/** A single identity card/entry within a section */
export interface IdentityEntry {
  /** Unique entry identifier */
  id: ID
  /** Section this entry belongs to */
  sectionId: IdentitySectionId
  /** Short title (e.g. 'Integrity') */
  title: string
  /** Rich text description (sanitized HTML) */
  description: string
  /** Optional tags for filtering/grouping */
  tags: string[]
  /** Sort order within the section */
  order: number
  /** When the entry was created */
  createdAt: ISODateString
  /** When the entry was last updated */
  updatedAt: ISODateString
}

// -----------------------------------------------------------------------------
// Identity Section
// -----------------------------------------------------------------------------

/** A named grouping of identity entries */
export interface IdentitySection {
  /** Section identifier */
  id: IdentitySectionId
  /** Display title */
  title: string
  /** Short description shown in the section header */
  description: string
  /** Lucide icon component used for the section header */
  icon: ComponentType<{ className?: string }>
  /** Ordered entries belonging to this section */
  entries: IdentityEntry[]
  /** Sort order of the section */
  order: number
}

// -----------------------------------------------------------------------------
// Identity Document
// -----------------------------------------------------------------------------

/** Full identity document persisted across sessions */
export interface IdentityDocument {
  /** All sections with their entries */
  sections: IdentitySection[]
  /** When the document was created */
  createdAt: ISODateString
  /** When the document was last updated */
  updatedAt: ISODateString
}

// -----------------------------------------------------------------------------
// Editor Types
// -----------------------------------------------------------------------------

/** Editable fields for creating/updating an entry */
export interface IdentityEntryInput {
  title: string
  description: string
  tags: string[]
}

/** Update event emitted when the identity document changes */
export interface IdentityUpdateEvent {
  /** What kind of change occurred */
  type: 'add' | 'update' | 'delete' | 'reorder' | 'move' | 'reset'
  /** Entry ID affected (if any) */
  entryId?: ID
  /** Section ID affected (if any) */
  sectionId?: IdentitySectionId
  /** Timestamp of the change */
  at: ISODateString
}

// -----------------------------------------------------------------------------
// Defaults
// -----------------------------------------------------------------------------

/** Creates an empty entry draft for a section (fresh id + timestamp) */
export function createEmptyEntry(sectionId: IdentitySectionId): IdentityEntry {
  const now = new Date().toISOString()
  return {
    id: `entry_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`,
    sectionId,
    title: '',
    description: '',
    tags: [],
    order: 0,
    createdAt: now,
    updatedAt: now
  }
}

