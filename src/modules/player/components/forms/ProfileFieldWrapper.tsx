/**
 * SOLO LEVELING - ProfileFieldWrapper Component
 *
 * Shared layout wrapper for all profile form fields.
 * Renders a label, optional description, the control,
 * an optional error message, and an optional character counter.
 */

import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface ProfileFieldWrapperProps {
  /** Field label */
  label: string
  /** Field description / helper text */
  description?: string
  /** The form control itself */
  children: ReactNode
  /** Error message (shows red border + message) */
  error?: string | null
  /** Current character count (shows counter) */
  count?: number
  /** Maximum character count */
  maxLength?: number
  /** Whether the field is required */
  required?: boolean
  /** Additional CSS classes for the container */
  className?: string
}

export function ProfileFieldWrapper({
  label,
  description,
  children,
  error,
  count,
  maxLength,
  required,
  className
}: ProfileFieldWrapperProps) {
  const showCounter = typeof count === 'number' && typeof maxLength === 'number'

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-xs font-medium text-foreground">
          {label}
          {required && <span className="ml-0.5 text-destructive">*</span>}
        </label>
        {showCounter && (
          <span
            className={cn(
              'text-[10px] tabular-nums',
              error ? 'text-destructive' : 'text-muted-foreground/60'
            )}
          >
            {count}/{maxLength}
          </span>
        )}
      </div>

      {description && (
        <p className="text-[11px] leading-snug text-muted-foreground/70">
          {description}
        </p>
      )}

      {children}

      {error && (
        <p className="text-[11px] font-medium text-destructive">{error}</p>
      )}
    </div>
  )
}

