/**
 * Ascendant - Top Bar Command Palette Button Component
 *
 * A search button that opens the global search dialog (Ctrl+K).
 * Can be used to open a command palette modal or search overlay.
 */

import { Search } from 'lucide-react'
import { cn } from '@/utils/cn'

interface TopBarCommandPaletteProps {
  /** Callback when the command palette button is clicked */
  onClick?: () => void
  /** Keyboard shortcut hint text */
  shortcut?: string
}

export function TopBarCommandPalette({
  onClick,
  shortcut = 'Ctrl K'
}: TopBarCommandPaletteProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex h-8 w-56 items-center gap-2 rounded-lg border border-border/30 px-2.5',
        'text-xs text-muted-foreground/60',
        'hover:bg-secondary/80 hover:text-muted-foreground hover:border-border/50',
        'transition-all duration-200'
      )}
      aria-label={`Search (${shortcut})`}
      title={`Search (${shortcut})`}
    >
      <Search className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">Search…</span>
      <kbd className="ml-auto rounded border border-border/30 px-1 py-0.5 text-[9px] font-medium text-muted-foreground/40">
        {shortcut}
      </kbd>
    </button>
  )
}