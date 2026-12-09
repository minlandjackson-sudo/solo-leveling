/**
 * SOLO LEVELING - Identity Store
 *
 * Central Zustand store for the Identity module.
 * Orchestrates the identity document lifecycle and coordinates
 * persistence through the IdentityService.
 *
 * This store is the single source of truth for the currently
 * loaded identity document.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ID } from '@/types'
import type {
  IdentityDocument,
  IdentityEntry,
  IdentityEntryInput,
  IdentitySectionId,
  IdentityUpdateEvent
} from '../types'
import { identityService } from '../services'

// -----------------------------------------------------------------------------
// State
// -----------------------------------------------------------------------------

interface IdentityState {
  /** The currently loaded identity document */
  document: IdentityDocument | null
  /** Current search query */
  searchQuery: string
  /** Section currently being viewed (null = all sections) */
  activeSection: IdentitySectionId | null
  /** Whether the document is being loaded */
  isLoading: boolean
  /** Whether a mutation is being saved */
  isSaving: boolean
  /** Error message from the last operation */
  error: string | null
  /** Whether the store has been initialized */
  hydrated: boolean
}

interface IdentityActions {
  /** Load the document from the service */
  loadDocument: () => Promise<IdentityDocument | null>
  /** Ensure a document exists (load or create) */
  ensureDocument: () => Promise<IdentityDocument>
  /** Set the document directly */
  setDocument: (document: IdentityDocument) => void
  /** Add a new entry to a section */
  addEntry: (
    sectionId: IdentitySectionId,
    input: IdentityEntryInput
  ) => Promise<IdentityEntry>
  /** Update an existing entry */
  updateEntry: (
    entryId: ID,
    patch: Partial<IdentityEntryInput>
  ) => Promise<IdentityEntry>
  /** Delete an entry */
  deleteEntry: (entryId: ID) => Promise<boolean>
  /** Reorder entries within a section */
  reorderEntries: (
    sectionId: IdentitySectionId,
    fromIndex: number,
    targetIndex: number
  ) => Promise<IdentityEntry[]>
  /** Move an entry to a different section */
  moveEntry: (entryId: ID, targetSectionId: IdentitySectionId) => Promise<void>
  /** Reset the document to defaults */
  resetDocument: () => Promise<IdentityDocument>
  /** Set the search query */
  setSearchQuery: (query: string) => void
  /** Set the active section */
  setActiveSection: (section: IdentitySectionId | null) => void
  /** Set loading state */
  setLoading: (isLoading: boolean) => void
  /** Set saving state */
  setSaving: (isSaving: boolean) => void
  /** Set error state */
  setError: (error: string | null) => void
  /** Mark the store as hydrated */
  setHydrated: (hydrated: boolean) => void
  /** Subscribe to identity update events */
  onUpdate: (callback: (event: IdentityUpdateEvent) => void) => () => void
  /** Reset the store to its initial state */
  reset: () => void
}

export type IdentityStore = IdentityState & IdentityActions

// -----------------------------------------------------------------------------
// Initial State
// -----------------------------------------------------------------------------

const initialState: IdentityState = {
  document: null,
  searchQuery: '',
  activeSection: null,
  isLoading: false,
  isSaving: false,
  error: null,
  hydrated: false
}

// -----------------------------------------------------------------------------
// Store
// -----------------------------------------------------------------------------

export const useIdentityStore = create<IdentityStore>()(
  persist(
    (set, _get) => ({
      ...initialState,

      loadDocument: async () => {
        set({ isLoading: true, error: null })
        try {
          const document = await identityService.loadDocument()
          set({ document, isLoading: false, hydrated: true })
          return document
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to load identity'
          set({ error: message, isLoading: false, hydrated: true })
          return null
        }
      },

      ensureDocument: async () => {
        set({ isLoading: true, error: null })
        try {
          const document = await identityService.ensureDocument()
          set({ document, isLoading: false, hydrated: true })
          return document
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to load identity'
          set({ error: message, isLoading: false, hydrated: true })
          throw error
        }
      },

      setDocument: (document) => {
        set({ document, error: null })
      },

      addEntry: async (sectionId, input) => {
        set({ isSaving: true, error: null })
        try {
          const entry = await identityService.addEntry(sectionId, input)
          // Refresh document from the service (source of truth after mutation)
          set({ document: identityService.getDocument(), isSaving: false })
          return entry
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to add entry'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      updateEntry: async (entryId, patch) => {
        set({ isSaving: true, error: null })
        try {
          const entry = await identityService.updateEntry(entryId, patch)
          set({ document: identityService.getDocument(), isSaving: false })
          return entry
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to update entry'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      deleteEntry: async (entryId) => {
        set({ isSaving: true, error: null })
        try {
          const deleted = await identityService.deleteEntry(entryId)
          set({ document: identityService.getDocument(), isSaving: false })
          return deleted
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to delete entry'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      reorderEntries: async (sectionId, fromIndex, targetIndex) => {
        set({ isSaving: true, error: null })
        try {
          const entries = await identityService.reorderEntries(
            sectionId,
            fromIndex,
            targetIndex
          )
          set({ document: identityService.getDocument(), isSaving: false })
          return entries
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to reorder entries'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      moveEntry: async (entryId, targetSectionId) => {
        set({ isSaving: true, error: null })
        try {
          await identityService.moveEntry(entryId, targetSectionId)
          set({ document: identityService.getDocument(), isSaving: false })
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to move entry'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      resetDocument: async () => {
        set({ isSaving: true, error: null })
        try {
          const document = await identityService.resetDocument()
          set({ document, isSaving: false })
          return document
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to reset identity'
          set({ error: message, isSaving: false })
          throw error
        }
      },

      setSearchQuery: (query) => {
        set({ searchQuery: query })
      },

      setActiveSection: (section) => {
        set({ activeSection: section })
      },

      setLoading: (isLoading) => {
        set({ isLoading })
      },

      setSaving: (isSaving) => {
        set({ isSaving })
      },

      setError: (error) => {
        set({ error })
      },

      setHydrated: (hydrated) => {
        set({ hydrated })
      },

      onUpdate: (callback) => {
        return identityService.onUpdate(callback)
      },

      reset: () => {
        set({ ...initialState })
      }
    }),
    {
      name: 'solo-leveling-identity-store',
      partialize: (state) => ({
        document: state.document,
        searchQuery: state.searchQuery,
        activeSection: state.activeSection
      })
    }
  )
)

