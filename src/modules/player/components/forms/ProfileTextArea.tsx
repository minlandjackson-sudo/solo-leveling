/**
 * SOLO LEVELING - ProfileTextArea Component
 *
 * Reusable multiline text area for the player profile form.
 * Supports labels, descriptions, validation errors, and
 * character counting.
 */

import { cn } from '@/utils/cn'
import { ProfileFieldWrapper } from './ProfileFieldWrapper'

export interface ProfileTextAreaProps {
  /** Field label */
  label: string
  /** Field value */
  value: string
  /** Change handler */
  onChange: (value: string) => void
  /** Field description / helper text */
  description?: string
  /** Placeholder text */
  placeholder?: string
  /** Error message */
  error?: string | null
  /** Maximum length (also shows counter) */
  maxLength?: number
  /** Number of visible rows */
  rows?: number
  /** Whether the field is required */
  required?: boolean
  /** Whether the field is disabled */
  disabled?: boolean
  /** Additional CSS classes for the container */
  className?: string
}

export function ProfileTextArea({
  label,
  value,
  onChange,
  description,
  placeholder,
  error,
  maxLength,
  rows = 3,
  required,
  disabled,
  className
}: ProfileTextAreaProps) {
  return (
    <ProfileFieldWrapper
      label={label}
      description={description}
      error={error}
      count={value.length}
      maxLength={maxLength}
      required={required}
      className={className}
    >
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        rows={rows}
        className={cn(
          'w-full resize-y rounded-md border bg-secondary/50 px-3 py-2 text-sm text-foreground',
          'placeholder:text-muted-foreground/40',
          'transition-colors duration-200',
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

