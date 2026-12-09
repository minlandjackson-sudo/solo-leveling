/**
 * SOLO LEVELING - IdentityEmptyState Component
 *
 * Empty state shown when a section has no entries yet.
 * Prompts the user to add their first entry.
 */

import { Plus } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface IdentityEmptyStateProps {
  /** Section title shown in the message */
  sectionTitle: string
  /** Called when the user clicks the add button */
  onAdd?: () => void
  /** Whether the section is in a filtered/empty search result */
  isFiltered?: boolean
  /** Additional CSS classes */
  className?: string
}

export function IdentityEmptyState({
  sectionTitle,
  onAdd,
  isFiltered = false,
  className
}: IdentityEmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border/50 bg-card/30 px-4 py-8 text-center',
        className
      )}
    >
      {isFiltered ? (
        <>
          <p className="text-sm text-muted-foreground">
            No matches in {sectionTitle}
          </p>
        </>
      ) : (
        <>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Plus className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              No entries in {sectionTitle}
            </p>
            <p className="text-xs text-muted-foreground/70">
              Add your first entry to start defining this part of your identity.
            </p>
          </div>
          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className={cn(
                'mt-1 flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium',
                'text-primary-foreground hover:bg-primary/90',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                'transition-colors duration-200'
              )}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Entry
            </button>
          )}
        </>
      )}
    </div>
  )
}

