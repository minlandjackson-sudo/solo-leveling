/**
 * SOLO LEVELING - IdentityPage
 *
 * Main page for the Identity module. Displays all 11 identity sections
 * with search, add/edit/delete/reorder functionality.
 *
 * Route: /identity
 */

import { useCallback, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from '@/components/toast'
import { useIdentity } from '../hooks'
import { useIdentitySearch } from '../hooks'
import { IDENTITY_SECTIONS, IDENTITY_SECTION_MAP } from '../constants'
import type { IdentityEntry, IdentityEntryInput, IdentitySectionId } from '../types'
import { IdentitySection } from '../components/IdentitySection'
import { IdentitySearchBar } from '../components/IdentitySearchBar'
import { IdentityEditor } from '../components/IdentityEditor'

export default function IdentityPage() {
  const {
    sections,
    isLoading,
    isSaving,
    error,
    hydrated,
    addEntry,
    updateEntry,
    deleteEntry,
    reorderEntries
  } = useIdentity()

  const {
    filteredSections,
    searchQuery,
    setSearchQuery,
    totalMatches,
    isSearching
  } = useIdentitySearch()

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false)
  const [editorSectionId, setEditorSectionId] = useState<IdentitySectionId>('core-values')
  const [editingEntry, setEditingEntry] = useState<IdentityEntry | null>(null)

  // Confirmation dialog for delete
  const [deleteConfirm, setDeleteConfirm] = useState<{
    entry: IdentityEntry
    sectionId: IdentitySectionId
  } | null>(null)

  // Resolve which sections to display (filtered vs all)
  const displaySections = useMemo(() => {
    if (isSearching) {
      return filteredSections.map((section) => ({
        meta: IDENTITY_SECTION_MAP[section.id],
        entries: section.entries
      }))
    }
    // Map the document sections to the metadata order
    return IDENTITY_SECTIONS.map((meta) => {
      const section = sections.find((s) => s.id === meta.id)
      return {
        meta,
        entries: section?.entries ?? []
      }
    })
  }, [sections, filteredSections, isSearching])

  // Handlers
  const handleAddEntry = useCallback(
    (sectionId: IdentitySectionId) => {
      setEditorSectionId(sectionId)
      setEditingEntry(null)
      setEditorOpen(true)
    },
    []
  )

  const handleEditEntry = useCallback(
    (sectionId: IdentitySectionId, entry: IdentityEntry) => {
      setEditorSectionId(sectionId)
      setEditingEntry(entry)
      setEditorOpen(true)
    },
    []
  )

  const handleSaveEntry = useCallback(
    async (input: IdentityEntryInput) => {
      try {
        if (editingEntry) {
          await updateEntry(editingEntry.id, input)
          toast.success('Entry updated')
        } else {
          await addEntry(editorSectionId, input)
          toast.success('Entry added')
        }
        setEditorOpen(false)
        setEditingEntry(null)
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to save entry')
      }
    },
    [editingEntry, editorSectionId, addEntry, updateEntry]
  )

  const handleDeleteEntry = useCallback(
    (sectionId: IdentitySectionId, entry: IdentityEntry) => {
      setDeleteConfirm({ entry, sectionId })
    },
    []
  )

  const confirmDelete = useCallback(async () => {
    if (!deleteConfirm) return
    try {
      await deleteEntry(deleteConfirm.entry.id)
      toast.success('Entry deleted')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete entry')
    }
    setDeleteConfirm(null)
  }, [deleteConfirm, deleteEntry])

  const handleMoveUp = useCallback(
    async (sectionId: IdentitySectionId, entry: IdentityEntry) => {
      const section = sections.find((s) => s.id === sectionId)
      if (!section) return
      const idx = section.entries.findIndex((e) => e.id === entry.id)
      if (idx <= 0) return
      await reorderEntries(sectionId, idx, idx - 1)
    },
    [sections, reorderEntries]
  )

  const handleMoveDown = useCallback(
    async (sectionId: IdentitySectionId, entry: IdentityEntry) => {
      const section = sections.find((s) => s.id === sectionId)
      if (!section) return
      const idx = section.entries.findIndex((e) => e.id === entry.id)
      if (idx < 0 || idx >= section.entries.length - 1) return
      await reorderEntries(sectionId, idx, idx + 1)
    },
    [sections, reorderEntries]
  )

  // Loading state
  if (isLoading && !hydrated) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          <p className="text-sm text-muted-foreground">Loading identity...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error && !hydrated) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-6 py-4 text-center">
          <p className="text-sm font-medium text-destructive">Failed to load identity</p>
          <p className="mt-1 text-xs text-muted-foreground">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 text-xs font-medium text-primary hover:underline"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Identity</h1>
          <p className="text-sm text-muted-foreground">
            Define who you are — your values, strengths, purpose, and vision.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isSaving && (
            <span className="text-[10px] text-muted-foreground/50">Saving...</span>
          )}
        </div>
      </div>

      {/* Search */}
      <IdentitySearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        matchCount={totalMatches}
        isSearching={isSearching}
      />

      {/* Delete confirmation dialog */}
      {deleteConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setDeleteConfirm(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-[320px] rounded-xl border border-border/50 bg-background p-6 shadow-2xl"
          >
            <h3 className="text-sm font-semibold text-foreground">Delete Entry</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Are you sure you want to delete &ldquo;{deleteConfirm.entry.title || 'Untitled'}&rdquo;? This action cannot be undone.
            </p>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex h-8 items-center rounded-md border border-border/40 bg-secondary/50 px-3 text-xs font-medium text-foreground hover:bg-secondary"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex h-8 items-center rounded-md bg-destructive px-3 text-xs font-medium text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Empty state (no sections at all) */}
      {!isSearching && displaySections.every((s) => s.entries.length === 0) && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border/40 bg-card/30 py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-foreground">No identity entries yet</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Start building your identity profile by adding entries to each section.
            Define your values, strengths, purpose, and more.
          </p>
        </div>
      )}

      {/* Sections */}
      <div className="space-y-6">
        {displaySections.map(({ meta, entries }) => (
          <IdentitySection
            key={meta.id}
            meta={meta}
            entries={entries}
            isFiltered={isSearching}
            onAddEntry={() => handleAddEntry(meta.id)}
            onEditEntry={(entry) => handleEditEntry(meta.id, entry)}
            onDeleteEntry={(entry) => handleDeleteEntry(meta.id, entry)}
            onMoveUp={(entry) => handleMoveUp(meta.id, entry)}
            onMoveDown={(entry) => handleMoveDown(meta.id, entry)}
          />
        ))}
      </div>

      {/* Editor modal */}
      <IdentityEditor
        isOpen={editorOpen}
        sectionId={editorSectionId}
        entry={editingEntry}
        onClose={() => {
          setEditorOpen(false)
          setEditingEntry(null)
        }}
        onSave={handleSaveEntry}
      />
    </div>
  )
}
