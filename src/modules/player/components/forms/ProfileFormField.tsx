/**
 * SOLO LEVELING - ProfileFormField Component
 *
 * Reusable text input field for the player profile form.
 * Supports labels, descriptions, validation errors, character
 * counting, and all standard input types.
 */

import { cn } from '@/utils/cn'
import { ProfileFieldWrapper } from './ProfileFieldWrapper'

export interface ProfileFormFieldProps {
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
  /** Input type */
  type?: 'text' | 'email' | 'url' | 'tel' | 'password'
  /** Whether the field is required */
  required?: boolean
  /** Whether the field is disabled */
  disabled?: boolean
  /** Autocomplete hint */
  autoComplete?: string
  /** Additional CSS classes for the container */
  className?: string
}

export function ProfileFormField({
  label,
  value,
  onChange,
  description,
  placeholder,
  error,
  maxLength,
  type = 'text',
  required,
  disabled,
  autoComplete,
  className
}: ProfileFormFieldProps) {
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
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        autoComplete={autoComplete}
        className={cn(
          'h-9 w-full rounded-md border bg-secondary/50 px-3 text-sm text-foreground',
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

