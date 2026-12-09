/**
 * SOLO LEVELING - useIdentity Hook
 *
 * Composable hook exposing the identity document and all mutations
 * from the identity store. Automatically hydrates the document on
 * first mount (guarded by the store's hydrated flag).
 *
 * @example
 * ```tsx
 * const { document, isLoading, addEntry, updateEntry } = useIdentity()
 * ```
 */

import { useCallback, useEffect } from 'react'
import type { ID } from '@/types'
import { useIdentityStore } from '../store'
import type { IdentityEntryInput, IdentitySectionId } from '../types'

export function useIdentity() {
  const document = useIdentityStore((s) => s.document)
  const searchQuery = useIdentityStore((s) => s.searchQuery)
  const activeSection = useIdentityStore((s) => s.activeSection)
  const isLoading = useIdentityStore((s) => s.isLoading)
  const isSaving = useIdentityStore((s) => s.isSaving)
  const error = useIdentityStore((s) => s.error)
  const hydrated = useIdentityStore((s) => s.hydrated)

  const loadDocument = useIdentityStore((s) => s.loadDocument)
  const ensureDocument = useIdentityStore((s) => s.ensureDocument)
  const addEntry = useIdentityStore((s) => s.addEntry)
  const updateEntry = useIdentityStore((s) => s.updateEntry)
  const deleteEntry = useIdentityStore((s) => s.deleteEntry)
  const reorderEntries = useIdentityStore((s) => s.reorderEntries)
  const moveEntry = useIdentityStore((s) => s.moveEntry)
  const resetDocument = useIdentityStore((s) => s.resetDocument)
  const setSearchQuery = useIdentityStore((s) => s.setSearchQuery)
  const setActiveSection = useIdentityStore((s) => s.setActiveSection)
  const setError = useIdentityStore((s) => s.setError)
  const setHydrated = useIdentityStore((s) => s.setHydrated)

  // Hydrate on first mount
  useEffect(() => {
    if (!hydrated) {
      ensureDocument()
        .catch((err) => {
          setError(err instanceof Error ? err.message : 'Failed to load identity')
        })
        .finally(() => setHydrated(true))
    }
  }, [hydrated, ensureDocument, setError, setHydrated])

  // Convenience helpers
  const addEntryToSection = useCallback(
    (sectionId: IdentitySectionId, input: IdentityEntryInput) => {
      return addEntry(sectionId, input)
    },
    [addEntry]
  )

  const moveEntryToSection = useCallback(
    (entryId: ID, targetSectionId: IdentitySectionId) => {
      return moveEntry(entryId, targetSectionId)
    },
    [moveEntry]
  )

  return {
    // State
    document,
    sections: document?.sections ?? [],
    searchQuery,
    activeSection,
    isLoading,
    isSaving,
    error,
    hydrated,

    // Mutations
    loadDocument,
    ensureDocument,
    addEntry: addEntryToSection,
    updateEntry,
    deleteEntry,
    reorderEntries,
    moveEntry: moveEntryToSection,
    resetDocument,

    // UI state
    setSearchQuery,
    setActiveSection
  }
}

