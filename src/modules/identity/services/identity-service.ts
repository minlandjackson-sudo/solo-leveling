/**
 * SOLO LEVELING - Identity Service
 *
 * Orchestrates the identity document lifecycle: creation, loading,
 * updating, reordering, and persistence. Persists the identity
 * document as a JSON file in the app's `userData` storage namespace
 * via the typed IPC bridge.
 *
 * This is a singleton service class. Use the exported `identityService`
 * instance rather than instantiating directly.
 *
 * @example
 * ```ts
 * import { identityService } from '@/modules/identity/services'
 *
 * const document = await identityService.ensureDocument()
 * ```
 */

import type { ID, ISODateString } from '@/types'
import type {
  IdentityDocument,
  IdentityEntry,
  IdentityEntryInput,
  IdentitySection,
  IdentitySectionId,
  IdentityUpdateEvent
} from '../types'
import { IDENTITY_SECTIONS } from '../constants'
import { createEmptyEntry } from '../types'
import {
  isIdentityEntryValid,
  reorderEntries,
  sanitizeRichText
} from '../utils'
import {
  IdentityEntryNotFoundError,
  IdentitySectionNotFoundError,
  IdentityServiceError
} from './errors'

// -----------------------------------------------------------------------------
// Storage Keys
// -----------------------------------------------------------------------------

/** Storage namespace used for identity data */
const STORAGE_NAMESPACE = 'userData' as const

/** File name for the identity document JSON */
const IDENTITY_FILE = 'identity-document.json'

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

/**
 * Builds a fresh identity document with all 11 sections,
 * each initialized with empty entries.
 */
export function createEmptyDocument(): IdentityDocument {
  const now = new Date().toISOString()
  return {
    sections: IDENTITY_SECTIONS.map((meta, index) => ({
      id: meta.id,
      title: meta.title,
      description: meta.description,
      icon: meta.icon,
      entries: [],
      order: index
    })) as IdentitySection[],
    createdAt: now,
    updatedAt: now
  }
}

// -----------------------------------------------------------------------------
// Identity Service
// -----------------------------------------------------------------------------

export class IdentityService {
  private currentDocument: IdentityDocument | null = null
  private listeners = new Set<(event: IdentityUpdateEvent) => void>()

  /**
   * Returns the currently loaded identity document, or null if none.
   */
  getDocument(): IdentityDocument | null {
    return this.currentDocument
  }

  /**
   * Returns the storage file path segments used for persistence.
   */
  private getStoragePath(): string[] {
    return ['identity', IDENTITY_FILE]
  }

  /**
   * Checks whether the storage IPC bridge is available.
   */
  private isStorageAvailable(): boolean {
    return typeof window !== 'undefined' && Boolean(window.soloLeveling?.storage)
  }

  /**
   * Loads the identity document from persistent storage.
   * Returns null when no document exists yet.
   */
  async loadDocument(): Promise<IdentityDocument | null> {
    if (!this.isStorageAvailable()) {
      return this.currentDocument
    }

    try {
      const stored = await window.soloLeveling.storage.readJson<IdentityDocument>(
        STORAGE_NAMESPACE,
        ...this.getStoragePath()
      )
      if (stored && Array.isArray(stored.sections)) {
        this.currentDocument = stored
        return stored
      }
      return null
    } catch (error) {
      console.error('[IdentityService] Failed to load document:', error)
      throw new IdentityServiceError('Failed to load identity document', error)
    }
  }

  /**
   * Creates or loads the identity document, ensuring one always exists.
   * Used on app start to hydrate the identity store.
   */
  async ensureDocument(): Promise<IdentityDocument> {
    const existing = await this.loadDocument()
    if (existing) return existing

    const document = createEmptyDocument()
    this.currentDocument = document
    await this.persist(document)
    return document
  }

  /**
   * Persists the given document to the storage namespace.
   */
  private async persist(document: IdentityDocument): Promise<void> {
    if (!this.isStorageAvailable()) {
      return
    }
    try {
      await window.soloLeveling.storage.writeJson(
        STORAGE_NAMESPACE,
        document,
        ...this.getStoragePath()
      )
    } catch (error) {
      console.error('[IdentityService] Failed to persist document:', error)
      throw new IdentityServiceError('Failed to save identity document', error)
    }
  }

  /**
   * Returns a section by id, or throws if missing.
   */
  private getSection(document: IdentityDocument, sectionId: IdentitySectionId): IdentitySection {
    const section = document.sections.find((s) => s.id === sectionId)
    if (!section) {
      throw new IdentitySectionNotFoundError(sectionId)
    }
    return section
  }

  /**
   * Adds a new entry to a section and persists.
   *
   * @param sectionId - Section to add to
   * @param input - Entry input (title, description, tags)
   * @returns The created entry
   */
  async addEntry(
    sectionId: IdentitySectionId,
    input: IdentityEntryInput
  ): Promise<IdentityEntry> {
    if (!this.currentDocument) {
      throw new IdentityServiceError('No identity document loaded')
    }

    // Sanitize + validate
    const cleanedInput: IdentityEntryInput = {
      title: input.title.trim(),
      description: sanitizeRichText(input.description),
      tags: (input.tags ?? []).map((t) => t.trim()).filter(Boolean)
    }

    if (!isIdentityEntryValid(cleanedInput)) {
      throw new IdentityServiceError('Identity entry validation failed')
    }

    const section = this.getSection(this.currentDocument, sectionId)
    const draft = createEmptyEntry(sectionId)
    const now = new Date().toISOString()

    const entry: IdentityEntry = {
      ...draft,
      title: cleanedInput.title,
      description: cleanedInput.description,
      tags: cleanedInput.tags,
      order: section.entries.length,
      createdAt: now,
      updatedAt: now
    }

    const nextDocument: IdentityDocument = {
      ...this.currentDocument,
      sections: this.currentDocument.sections.map((s) =>
        s.id === sectionId
          ? { ...s, entries: [...s.entries, entry] }
          : s
      ),
      updatedAt: now
    }

    this.currentDocument = nextDocument
    await this.persist(nextDocument)
    this.emit({ type: 'add', entryId: entry.id, sectionId, at: now })
    return entry
  }

  /**
   * Updates an existing entry and persists.
   *
   * @param entryId - Entry id to update
   * @param patch - Partial entry input
   * @returns The updated entry
   */
  async updateEntry(
    entryId: ID,
    patch: Partial<IdentityEntryInput>
  ): Promise<IdentityEntry> {
    if (!this.currentDocument) {
      throw new IdentityServiceError('No identity document loaded')
    }

    let updatedEntry: IdentityEntry | null = null
    let sectionId: IdentitySectionId | null = null
    const now = new Date().toISOString()

    const nextDocument: IdentityDocument = {
      ...this.currentDocument,
      sections: this.currentDocument.sections.map((section) => {
        const entryIndex = section.entries.findIndex((e) => e.id === entryId)
        if (entryIndex === -1) return section

        const existing = section.entries[entryIndex]
        const merged: IdentityEntryInput = {
          title: patch.title?.trim() ?? existing.title,
          description:
            patch.description !== undefined
              ? sanitizeRichText(patch.description)
              : existing.description,
          tags:
            patch.tags !== undefined
              ? patch.tags.map((t) => t.trim()).filter(Boolean)
              : existing.tags
        }

        if (!isIdentityEntryValid(merged)) {
          throw new IdentityServiceError('Identity entry validation failed')
        }

        updatedEntry = {
          ...existing,
          title: merged.title,
          description: merged.description,
          tags: merged.tags,
          updatedAt: now
        }
        sectionId = section.id

        const entries = [...section.entries]
        entries[entryIndex] = updatedEntry
        return { ...section, entries }
      }),
      updatedAt: now
    }

    if (!updatedEntry || !sectionId) {
      throw new IdentityEntryNotFoundError(entryId)
    }

    this.currentDocument = nextDocument
    await this.persist(nextDocument)
    this.emit({ type: 'update', entryId, sectionId, at: now })
    return updatedEntry
  }

  /**
   * Deletes an entry and persists.
   *
   * @param entryId - Entry id to delete
   * @returns True if the entry was removed
   */
  async deleteEntry(entryId: ID): Promise<boolean> {
    if (!this.currentDocument) {
      throw new IdentityServiceError('No identity document loaded')
    }

    let found = false
    let sectionId: IdentitySectionId | null = null
    const now = new Date().toISOString()

    const nextDocument: IdentityDocument = {
      ...this.currentDocument,
      sections: this.currentDocument.sections
        .map((section) => {
          const remaining = section.entries.filter((e) => e.id !== entryId)
          if (remaining.length !== section.entries.length) {
            found = true
            sectionId = section.id
            return {
              ...section,
              entries: remaining.map((e, index) => ({ ...e, order: index }))
            }
          }
          return section
        }),
      updatedAt: now
    }

    if (!found) {
      throw new IdentityEntryNotFoundError(entryId)
    }

    this.currentDocument = nextDocument
    await this.persist(nextDocument)
    this.emit({ type: 'delete', entryId, sectionId: sectionId ?? undefined, at: now })
    return true
  }

  /**
   * Reorders entries within a section and persists.
   *
   * @param sectionId - Section containing the entries
   * @param fromIndex - Current index of the dragged entry
   * @param targetIndex - Target index to move to
   */
  async reorderEntries(
    sectionId: IdentitySectionId,
    fromIndex: number,
    targetIndex: number
  ): Promise<IdentityEntry[]> {
    if (!this.currentDocument) {
      throw new IdentityServiceError('No identity document loaded')
    }

    const section = this.getSection(this.currentDocument, sectionId)
    const reordered = reorderEntries(section.entries, fromIndex, targetIndex)
    if (reordered === section.entries) {
      return section.entries
    }

    const now = new Date().toISOString()
    const nextDocument: IdentityDocument = {
      ...this.currentDocument,
      sections: this.currentDocument.sections.map((s) =>
        s.id === sectionId ? { ...s, entries: reordered } : s
      ),
      updatedAt: now
    }

    this.currentDocument = nextDocument
    await this.persist(nextDocument)
    this.emit({ type: 'reorder', sectionId, at: now })
    return reordered
  }

  /**
   * Moves an entry from one section to another and persists.
   *
   * @param entryId - Entry id to move
   * @param targetSectionId - Destination section
   */
  async moveEntry(
    entryId: ID,
    targetSectionId: IdentitySectionId
  ): Promise<void> {
    if (!this.currentDocument) {
      throw new IdentityServiceError('No identity document loaded')
    }

    // Validate target section exists
    this.getSection(this.currentDocument, targetSectionId)

    // Locate the entry and its current section
    let sourceSectionId: IdentitySectionId | null = null
    let movedEntry: IdentityEntry | null = null
    for (const section of this.currentDocument.sections) {
      const found = section.entries.find((e) => e.id === entryId)
      if (found) {
        sourceSectionId = section.id
        movedEntry = found
        break
      }
    }

    if (!movedEntry || !sourceSectionId) {
      throw new IdentityEntryNotFoundError(entryId)
    }

    // Already in the target section — no-op
    if (sourceSectionId === targetSectionId) return

    const now = new Date().toISOString()
    const entry = movedEntry

    const sections = this.currentDocument.sections.map((section) => {
      if (section.id === targetSectionId) {
        // Append the moved entry to the target section
        return {
          ...section,
          entries: [
            ...section.entries,
            {
              ...entry,
              sectionId: targetSectionId,
              order: section.entries.length
            }
          ]
        }
      }
      if (section.id === sourceSectionId) {
        // Remove from the source section and re-normalize order
        const remaining = section.entries.filter((e) => e.id !== entryId)
        return {
          ...section,
          entries: remaining.map((e, index) => ({ ...e, order: index }))
        }
      }
      return section
    })

    const nextDocument: IdentityDocument = {
      ...this.currentDocument,
      sections,
      updatedAt: now
    }

    this.currentDocument = nextDocument
    await this.persist(nextDocument)
    this.emit({ type: 'move', entryId, sectionId: targetSectionId, at: now })
  }

  /**
   * Resets the document to its default empty state and persists.
   */
  async resetDocument(): Promise<IdentityDocument> {
    const document = createEmptyDocument()
    this.currentDocument = document
    await this.persist(document)
    this.emit({ type: 'reset', at: new Date().toISOString() })
    return document
  }

  /**
   * Subscribes to identity document change events.
   * Returns an unsubscribe function.
   */
  onUpdate(callback: (event: IdentityUpdateEvent) => void): () => void {
    this.listeners.add(callback)
    return () => {
      this.listeners.delete(callback)
    }
  }

  /**
   * Emits an identity change event to all listeners.
   */
  private emit(event: IdentityUpdateEvent): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('[IdentityService] Listener error:', error)
      }
    })
  }

  /**
   * Returns the last-updated timestamp for an entry.
   */
  static formatUpdatedAt(updatedAt: ISODateString): string {
    return new Date(updatedAt).toLocaleString()
  }
}

/** Singleton instance */
export const identityService = new IdentityService()

