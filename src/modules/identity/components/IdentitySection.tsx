/**
 * SOLO LEVELING - IdentitySection Component
 *
 * Renders a single identity section with its header, metadata,
 * entry cards, empty state, and add button.
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { IdentityEntry } from '../types'
import type { IdentitySectionMeta } from '../constants'
import { IdentityCard } from './IdentityCard'
import { IdentityEmptyState } from './IdentityEmptyState'

export interface IdentitySectionProps {
  /** Section metadata (icon, title, description, color) */
  meta: IdentitySectionMeta
  /** Section entries to display */
  entries: IdentityEntry[]
  /** Whether this section is filtered (empty state variant) */
  isFiltered?: boolean
  /** Called when the user wants to add a new entry */
  onAddEntry?: () => void
  /** Called when the user wants to edit an entry */
  onEditEntry?: (entry: IdentityEntry) => void
  /** Called when the user wants to delete an entry */
  onDeleteEntry?: (entry: IdentityEntry) => void
  /** Called when the user requests moving an entry up */
  onMoveUp?: (entry: IdentityEntry) => void
  /** Called when the user requests moving an entry down */
  onMoveDown?: (entry: IdentityEntry) => void
  /** Additional CSS classes */
  className?: string
}

export function IdentitySection({
  meta,
  entries,
  isFiltered = false,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onMoveUp,
  onMoveDown,
  className
}: IdentitySectionProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const Icon = meta.icon
  const showEmpty = !isFiltered && entries.length === 0
  const showFilteredEmpty = isFiltered && entries.length === 0

  return (
    <div className={cn('space-y-3', className)}>
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${meta.color}20`, color: meta.color }}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">{meta.title}</h3>
            {meta.description && (
              <p className="text-[11px] leading-tight text-muted-foreground/70">
                {meta.description}
              </p>
            )}
          </div>
          {entries.length > 0 && (
            <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary/60 px-1.5 text-[10px] font-medium text-muted-foreground">
              {entries.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {onAddEntry && (
            <button
              type="button"
              onClick={onAddEntry}
              aria-label={`Add entry to ${meta.title}`}
              title="Add entry"
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/60',
                'hover:bg-secondary/70 hover:text-primary',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                'transition-colors duration-150'
              )}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? 'Expand section' : 'Collapse section'}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/40',
              'hover:bg-secondary/70 hover:text-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              'transition-colors duration-150'
            )}
          >
            <svg
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-200',
                isCollapsed ? '-rotate-90' : ''
              )}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="space-y-2 overflow-hidden"
          >
            {/* Entries */}
            {entries.map((entry, index) => (
              <IdentityCard
                key={entry.id}
                entry={entry}
                isFirst={index === 0}
                isLast={index === entries.length - 1}
                onEdit={onEditEntry}
                onDelete={onDeleteEntry}
                onMoveUp={onMoveUp}
                onMoveDown={onMoveDown}
              />
            ))}

            {/* Empty state */}
            {showEmpty && (
              <IdentityEmptyState
                sectionTitle={meta.title}
                onAdd={onAddEntry}
              />
            )}
            {showFilteredEmpty && (
              <IdentityEmptyState
                sectionTitle={meta.title}
                isFiltered
              />
            )}

            {/* Add button at bottom when entries exist */}
            {!showEmpty && onAddEntry && (
              <button
                type="button"
                onClick={onAddEntry}
                className={cn(
                  'flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/30 py-2.5 text-xs',
                  'text-muted-foreground/60 hover:text-primary hover:border-primary/40',
                  'hover:bg-primary/5 transition-colors duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                )}
              >
                <Plus className="h-3.5 w-3.5" />
                Add entry
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
