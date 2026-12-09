/**
 * SOLO LEVELING - ProfileSelect Component
 *
 * Reusable select dropdown for the player profile form.
 * Supports labels, descriptions, validation errors, and
 * optional "no selection" state.
 */

import { useRef, useState, useEffect } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import { ProfileFieldWrapper } from './ProfileFieldWrapper'
import type { ProfileOption } from '../../types'

export interface ProfileSelectProps {
  /** Field label */
  label: string
  /** Field value */
  value: string
  /** Change handler */
  onChange: (value: string) => void
  /** Available options */
  options: ProfileOption[]
  /** Field description / helper text */
  description?: string
  /** Placeholder when no value selected */
  placeholder?: string
  /** Error message */
  error?: string | null
  /** Whether the field is required */
  required?: boolean
  /** Whether the field is disabled */
  disabled?: boolean
  /** Whether to show a clear (X) button */
  clearable?: boolean
  /** Additional CSS classes for the container */
  className?: string
}

export function ProfileSelect({
  label,
  value,
  onChange,
  options,
  description,
  placeholder = 'Select an option',
  error,
  required,
  disabled,
  clearable,
  className
}: ProfileSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [isOpen])

  return (
    <ProfileFieldWrapper
      label={label}
      description={description}
      error={error}
      required={required}
      className={className}
    >
      <div ref={ref} className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'flex h-9 w-full items-center justify-between gap-2 rounded-md border bg-secondary/50 px-3 text-sm',
            'transition-colors duration-200',
            'focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary/40',
            error
              ? 'border-destructive/60 focus:border-destructive focus:ring-destructive/40'
              : 'border-border/40 hover:border-border/60',
            disabled && 'cursor-not-allowed opacity-50'
          )}
        >
          <span
            className={cn(
              'truncate',
              selected ? 'text-foreground' : 'text-muted-foreground/40'
            )}
          >
            {selected?.label ?? placeholder}
          </span>

          <span className="flex items-center gap-1">
            {clearable && value && (
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  onChange('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.stopPropagation()
                    onChange('')
                  }
                }}
                className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground/50 hover:text-foreground"
                aria-label="Clear selection"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronDown
              className={cn(
                'h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform',
                isOpen && 'rotate-180'
              )}
            />
          </span>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 top-full z-50 mt-1 max-h-56 overflow-y-auto rounded-md border border-border/50 bg-popover shadow-lg"
            >
              {options.length === 0 && (
                <div className="px-3 py-2 text-xs text-muted-foreground">
                  No options available
                </div>
              )}
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value)
                    setIsOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors',
                    'hover:bg-secondary/80',
                    opt.value === value
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground'
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {opt.value === value && <Check className="h-3.5 w-3.5 flex-shrink-0" />}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ProfileFieldWrapper>
  )
}

