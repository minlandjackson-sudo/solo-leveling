/**
 * SOLO LEVELING - Top Bar Command Palette Button Component
 *
 * A button that triggers the command palette (⌘K).
 * Can be used to open a command palette modal or search overlay.
 */

import { Command } from 'lucide-react'
import { cn } from '@/utils/cn'

interface TopBarCommandPaletteProps {
  /** Callback when the command palette button is clicked */
  onClick?: () => void
  /** Keyboard shortcut hint text */
  shortcut?: string
}

export function TopBarCommandPalette({
  onClick,
  shortcut = '⌘K'
}: TopBarCommandPaletteProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex h-8 items-center gap-1.5 rounded-lg border border-border/30 px-2.5',
        'text-xs text-muted-foreground/60',
        'hover:bg-secondary/80 hover:text-muted-foreground hover:border-border/50',
        'transition-all duration-200'
      )}
      aria-label={`Command palette (${shortcut})`}
      title={`Command palette (${shortcut})`}
    >
      <Command className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">Commands</span>
      <kbd className="ml-1 rounded border border-border/30 px-1 py-0.5 text-[9px] font-medium text-muted-foreground/40">
        {shortcut}
      </kbd>
    </button>
  )
}