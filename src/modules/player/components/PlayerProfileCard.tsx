/**
 * SOLO LEVELING - PlayerProfileCard Component
 *
 * Orchestration component that toggles between the read-only
 * profile view and the editable profile form. Handles the
 * edit/cancel flow and keyboard shortcuts.
 */

import { useState, useCallback } from 'react'
import { Edit2, X, Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import { usePlayer } from '../hooks'
import { PlayerProfileView } from './PlayerProfileView'
import { PlayerProfileForm } from './PlayerProfileForm'

export interface PlayerProfileCardProps {
  /** Whether to show the level bar */
  showLevel?: boolean
  /** Whether to show the rank badge */
  showRank?: boolean
  /** Whether the card is initially in edit mode */
  defaultEditing?: boolean
  /** Additional CSS classes */
  className?: string
}

export function PlayerProfileCard({
  showLevel = true,
  showRank = true,
  defaultEditing = false,
  className
}: PlayerProfileCardProps) {
  const { profile, isLoading, createProfile } = usePlayer()
  const [isEditing, setIsEditing] = useState(defaultEditing)

  const handleEdit = useCallback(() => {
    setIsEditing(true)
  }, [])

  const handleCancel = useCallback(() => {
    setIsEditing(false)
  }, [])

  const handleSaved = useCallback(() => {
    setIsEditing(false)
  }, [])

  const handleCreateProfile = useCallback(async () => {
    try {
await createProfile('Player', undefined)
    } catch {
      // Error is handled by the store
    }
  }, [createProfile])

  // Empty state — no profile exists yet
  if (!profile && !isLoading) {
    return (
      <div className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-border/40 bg-card/30 p-8 text-center',
        className
      )}>
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Plus className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-base font-semibold text-foreground">No Hunter Profile</h3>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground/70">
          Create your character profile to begin tracking your Solo Leveling journey.
        </p>
        <button
          type="button"
          onClick={handleCreateProfile}
          className="mt-4 flex h-8 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors duration-200"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Profile
        </button>
      </div>
    )
  }

  return (
    <div className={cn('group relative', className)}>
      {/* Edit / Close button */}
      <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
        <AnimatePresence mode="wait">
          {isEditing ? (
            <motion.button
              key="close"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              type="button"
              onClick={handleCancel}
              className="flex h-7 items-center gap-1 rounded-md border border-border/40 bg-secondary/80 px-2 text-xs font-medium text-foreground backdrop-blur hover:bg-secondary transition-colors duration-200"
              aria-label="Close editor"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </motion.button>
          ) : (
            <motion.button
              key="edit"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              type="button"
              onClick={handleEdit}
              className="flex h-7 items-center gap-1 rounded-md border border-border/40 bg-secondary/80 px-2 text-xs font-medium text-foreground backdrop-blur opacity-0 group-hover:opacity-100 hover:bg-secondary transition-colors duration-200"
              aria-label="Edit profile"
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <PlayerProfileForm onSaved={handleSaved} onCancel={handleCancel} />
          </motion.div>
        ) : (
          <motion.div
            key="view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-lg border border-border/40 bg-card/50 p-5"
          >
            <PlayerProfileView showLevel={showLevel} showRank={showRank} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
