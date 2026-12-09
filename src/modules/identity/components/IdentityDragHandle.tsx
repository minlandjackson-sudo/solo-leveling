/**
 * SOLO LEVELING - IdentityDragHandle Component
 *
 * Visual drag handle for reordering identity cards.
 * Provides up/down buttons for keyboard/touch reordering
 * as well as a grab handle for pointer-based drag.
 */

import { GripVertical, ChevronUp, ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface IdentityDragHandleProps {
  /** Called when the user requests moving up */
  onMoveUp?: () => void
  /** Called when the user requests moving down */
  onMoveDown?: () => void
  /** Whether the up button is disabled (first item) */
  canMoveUp?: boolean
  /** Whether the down button is disabled (last item) */
  canMoveDown?: boolean
  /** Additional CSS classes */
  className?: string
  /** Accessible label for the handle group */
  label?: string
}

export function IdentityDragHandle({
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  className,
  label = 'Reorder entry'
}: IdentityDragHandleProps) {
  return (
    <div
      className={cn('flex items-center gap-0.5', className)}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={onMoveUp}
        disabled={!canMoveUp}
        aria-label="Move up"
        title="Move up"
        className={cn(
          'flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground/60',
          'hover:bg-secondary/70 hover:text-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted-foreground/60',
          'transition-colors duration-150'
        )}
      >
        <ChevronUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={!canMoveDown}
        aria-label="Move down"
        title="Move down"
        className={cn(
          'flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground/60',
          'hover:bg-secondary/70 hover:text-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted-foreground/60',
          'transition-colors duration-150'
        )}
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
      <span
        aria-hidden
        className={cn(
          'ml-0.5 flex h-6 w-6 cursor-grab items-center justify-center rounded-md',
          'text-muted-foreground/40 hover:text-muted-foreground',
          'active:cursor-grabbing'
        )}
        title="Drag to reorder"
      >
        <GripVertical className="h-4 w-4" />
      </span>
    </div>
  )
}

