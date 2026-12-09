/**
 * SOLO LEVELING - Settings Control Components
 *
 * Reusable form controls for settings pages:
 * - Toggle (switch)
 * - Select (dropdown)
 * - TextInput
 * - Slider (range)
 * - Keybind (keyboard shortcut recorder)
 * - Button
 */

import { useState, useRef, useEffect, useCallback } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'

// ---------------------------------------------------------------------------
// Toggle Switch
// ---------------------------------------------------------------------------
interface SettingsToggleProps {
  checked: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
}

export function SettingsToggle({ checked, onChange, disabled }: SettingsToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full',
        'transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        checked ? 'bg-primary' : 'bg-secondary',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={cn(
          'inline-block h-4 w-4 rounded-full bg-white shadow-sm',
          checked ? 'ml-auto mr-1' : 'ml-1'
        )}
      />
    </button>
  )
}

// ---------------------------------------------------------------------------
// Select Dropdown
// ---------------------------------------------------------------------------
interface SettingsSelectOption {
  value: string | number
  label: string
}

interface SettingsSelectProps {
  value: string | number
  options: SettingsSelectOption[]
  onChange: (value: string | number) => void
  disabled?: boolean
}

export function SettingsSelect({ value, options, onChange, disabled }: SettingsSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [isOpen])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex h-8 min-w-32 items-center justify-between gap-2 rounded-md border border-border/40 bg-secondary/50 px-3 text-xs',
          'hover:bg-secondary hover:border-border/60 transition-colors duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <span className="text-foreground">{selected?.label ?? value}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-1 w-full min-w-32 overflow-hidden rounded-md border border-border/50 bg-popover shadow-lg"
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { onChange(opt.value); setIsOpen(false) }}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2 text-xs transition-colors',
                  'hover:bg-secondary/80',
                  opt.value === value ? 'text-primary font-medium' : 'text-muted-foreground'
                )}
              >
                {opt.label}
                {opt.value === value && <Check className="h-3 w-3" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Text Input
// ---------------------------------------------------------------------------
interface SettingsInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  type?: 'text' | 'password' | 'number'
  maxLength?: number
}

export function SettingsInput({
  value,
  onChange,
  placeholder,
  disabled,
  type = 'text',
  maxLength
}: SettingsInputProps) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      maxLength={maxLength}
      className={cn(
        'h-8 w-48 rounded-md border border-border/40 bg-secondary/50 px-3 text-xs text-foreground',
        'placeholder:text-muted-foreground/40',
        'hover:bg-secondary hover:border-border/60 transition-colors duration-200',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary/40',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    />
  )
}

// ---------------------------------------------------------------------------
// Slider
// ---------------------------------------------------------------------------
interface SettingsSliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  unit?: string
}

export function SettingsSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  unit
}: SettingsSliderProps) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className={cn(
          'h-1.5 w-32 cursor-pointer appearance-none rounded-full bg-secondary',
          'accent-primary',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      />
      <span className="w-12 text-right text-xs font-medium text-muted-foreground">
        {value}{unit}
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Keybind Recorder
// ---------------------------------------------------------------------------
interface SettingsKeybindProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function SettingsKeybind({ value, onChange, disabled }: SettingsKeybindProps) {
  const [recording, setRecording] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)

  const handleKey = useCallback((e: KeyboardEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.key === 'Escape') {
      setRecording(false)
      return
    }
    const parts: string[] = []
    if (e.ctrlKey || e.metaKey) parts.push('CmdOrCtrl')
    if (e.shiftKey) parts.push('Shift')
    if (e.altKey) parts.push('Alt')
    if (!['Control', 'Meta', 'Shift', 'Alt'].includes(e.key)) {
      parts.push(e.key.charAt(0).toUpperCase() + e.key.slice(1))
    }
    if (parts.length > 0) {
      onChange(parts.join('+'))
      setRecording(false)
    }
  }, [onChange])

  useEffect(() => {
    if (!recording) return
    window.addEventListener('keydown', handleKey, { capture: true })
    return () => window.removeEventListener('keydown', handleKey, { capture: true })
  }, [recording, handleKey])

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={() => setRecording(!recording)}
      className={cn(
        'flex h-8 min-w-32 items-center justify-center rounded-md border px-3 text-xs font-medium',
        'transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        recording
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border/40 bg-secondary/50 text-foreground hover:bg-secondary',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      {recording ? 'Press keys...' : value || 'Not set'}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------
interface SettingsButtonProps {
  onClick: () => void
  children: React.ReactNode
  variant?: 'default' | 'destructive' | 'outline'
  disabled?: boolean
}

export function SettingsButton({
  onClick,
  children,
  variant = 'default',
  disabled
}: SettingsButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium',
        'transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        disabled && 'opacity-50 cursor-not-allowed',
        variant === 'default' && 'bg-primary text-primary-foreground hover:bg-primary/90',
        variant === 'destructive' && 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        variant === 'outline' && 'border border-border/40 bg-secondary/50 text-foreground hover:bg-secondary'
      )}
    >
      {children}
    </button>
  )
}