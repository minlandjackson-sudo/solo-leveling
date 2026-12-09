/**
 * SOLO LEVELING - Settings Row Component
 *
 * Reusable row layout for individual settings with label, description, and control.
 */

import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface SettingsRowProps {
  /** Setting label */
  label: string
  /** Setting description */
  description?: string
  /** The control component (toggle, select, input, etc.) */
  children: ReactNode
  /** Additional CSS classes */
  className?: string
  /** Whether this setting is disabled */
  disabled?: boolean
}

export function SettingsRow({
  label,
  description,
  children,
  className,
  disabled = false
}: SettingsRowProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-lg border border-border/30 bg-card/50 px-4 py-3',
        'transition-colors duration-200 hover:bg-card/80',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      <div className="flex-1 min-w-0 pr-4">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground/70">{description}</p>
        )}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  )
}