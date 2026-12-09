/**
 * SOLO LEVELING - ProfileDatePicker Component
 *
 * Reusable date input for the player profile form.
 * Uses a native date input with label, description, and
 * validation error support.
 */

import { cn } from '@/utils/cn'
import { ProfileFieldWrapper } from './ProfileFieldWrapper'

export interface ProfileDatePickerProps {
  /** Field label */
  label: string
  /** Field value (YYYY-MM-DD) */
  value: string
  /** Change handler */
  onChange: (value: string) => void
  /** Field description / helper text */
  description?: string
  /** Error message */
  error?: string | null
  /** Maximum selectable date */
  max?: string
  /** Minimum selectable date */
  min?: string
  /** Whether the field is required */
  required?: boolean
  /** Whether the field is disabled */
  disabled?: boolean
  /** Additional CSS classes for the container */
  className?: string
}

export function ProfileDatePicker({
  label,
  value,
  onChange,
  description,
  error,
  max,
  min,
  required,
  disabled,
  className
}: ProfileDatePickerProps) {
  return (
    <ProfileFieldWrapper
      label={label}
      description={description}
      error={error}
      required={required}
      className={className}
    >
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        max={max}
        min={min}
        disabled={disabled}
        className={cn(
          'h-9 w-full rounded-md border bg-secondary/50 px-3 text-sm text-foreground',
          'placeholder:text-muted-foreground/40',
          'transition-colors duration-200',
          '[color-scheme:dark]',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary/40',
          error
            ? 'border-destructive/60 focus:border-destructive focus:ring-destructive/40'
            : 'border-border/40 hover:border-border/60',
          disabled && 'cursor-not-allowed opacity-50'
        )}
      />
    </ProfileFieldWrapper>
  )
}

