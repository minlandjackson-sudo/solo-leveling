/**
 * SOLO LEVELING - Settings Section Component
 *
 * Reusable section wrapper for settings pages.
 * Provides consistent layout with title, description, and content.
 */

import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface SettingsSectionProps {
  /** Section title */
  title: string
  /** Section description */
  description?: string
  /** Section content */
  children: ReactNode
  /** Additional CSS classes */
  className?: string
}

export function SettingsSection({
  title,
  description,
  children,
  className
}: SettingsSectionProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="text-xs text-muted-foreground/70">{description}</p>
        )}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  )
}