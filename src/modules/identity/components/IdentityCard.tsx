/**
 * SOLO LEVELING - IdentityCard Component
 *
 * Reusable card for displaying a single identity entry.
 * Includes title, rich text description, tags, drag handle,
 * and edit/delete actions. Used across all 11 identity sections.
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil, Trash2, Tag } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { IdentityEntry } from '../types'
import { IdentityRichText } from './IdentityRichText'
import { IdentityDragHandle } from './IdentityDragHandle'
import { isEntryEmpty } from '../utils'

export interface IdentityCardProps {
  /** Entry to display */
  entry: IdentityEntry
  /** Whether this is the first card in the section */
  isFirst?: boolean
  /** Whether this is the last card in the section */
  isLast?: boolean
  /** Called when the user requests editing this entry */
  onEdit?: (entry: IdentityEntry) => void
  /** Called when the user requests deleting this entry */
  onDelete?: (entry: IdentityEntry) => void
  /** Called when the user requests moving this entry up */
  onMoveUp?: (entry: IdentityEntry) => void
  /** Called when the user requests moving this entry down */
  onMoveDown?: (entry: IdentityEntry) => void
  /** Additional CSS classes */
  className?: string
}

export function IdentityCard({
  entry,
  isFirst = false,
  isLast = false,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  className
}: IdentityCardProps) {
  const [isDragging] = useState(false)
  const isEmpty = isEntryEmpty(entry)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={cn(
        'group relative rounded-lg border border-border/40 bg-card/60 backdrop-blur-sm',
        'transition-colors duration-200 hover:border-border/70 hover:bg-card',
        isDragging && 'border-primary/50 shadow-lg shadow-primary/5',
        isEmpty && 'opacity-60',
        className
      )}
    >
      <div className="flex items-start gap-3 p-4">
        {/* Drag + reorder controls */}
        <div className="mt-0.5 flex flex-col items-center">
          <IdentityDragHandle
            canMoveUp={!isFirst}
            canMoveDown={!isLast}
            onMoveUp={() => onMoveUp?.(entry)}
            onMoveDown={() => onMoveDown?.(entry)}
          />
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-semibold text-foreground">
              {entry.title.trim() || <span className="text-muted-foreground/50">Untitled entry</span>}
            </h4>

            {/* Actions */}
            <div
              className={cn(
                'flex items-center gap-0.5 opacity-0 transition-opacity duration-150',
                'group-hover:opacity-100 focus-within:opacity-100'
              )}
            >
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(entry)}
                  aria-label="Edit entry"
                  title="Edit"
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/60',
                    'hover:bg-secondary/70 hover:text-primary',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                  )}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(entry)}
                  aria-label="Delete entry"
                  title="Delete"
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/60',
                    'hover:bg-destructive/10 hover:text-destructive',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                  )}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Description */}
          {entry.description && (
            <div className="mt-1.5">
              <IdentityRichText html={entry.description} />
            </div>
          )}

          {/* Tags */}
          {entry.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Tag className="h-3 w-3 text-muted-foreground/40" />
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    'inline-flex items-center rounded-full bg-secondary/60 px-2 py-0.5',
                    'text-[10px] font-medium text-muted-foreground'
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

