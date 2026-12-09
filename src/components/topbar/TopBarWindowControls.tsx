/**
 * SOLO LEVELING - Top Bar Window Controls Component
 *
 * Custom window control buttons for the Electron title bar.
 * Includes minimize, maximize/restore, and close buttons.
 * Designed to work with Electron's IPC for window management.
 */

import { Minus, Square, X, Copy } from 'lucide-react'
import { cn } from '@/utils/cn'

interface TopBarWindowControlsProps {
  /** Whether to show window controls (Electron desktop) */
  show?: boolean
  /** Callback when minimize is clicked */
  onMinimize?: () => void
  /** Callback when maximize/restore is clicked */
  onMaximize?: () => void
  /** Callback when close is clicked */
  onClose?: () => void
  /** Whether the window is currently maximized */
  isMaximized?: boolean
}

export function TopBarWindowControls({
  show = true,
  onMinimize,
  onMaximize,
  onClose,
  isMaximized = false
}: TopBarWindowControlsProps) {
  if (!show) return null

  return (
    <div className="flex items-center gap-1">
      {/* Minimize */}
      <button
        onClick={onMinimize}
        className={cn(
          'flex h-7 w-7 items-center justify-center rounded-lg',
          'text-muted-foreground/60 hover:text-foreground hover:bg-secondary/80',
          'transition-all duration-200'
        )}
        aria-label="Minimize"
        title="Minimize"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>

      {/* Maximize/Restore */}
      <button
        onClick={onMaximize}
        className={cn(
          'flex h-7 w-7 items-center justify-center rounded-lg',
          'text-muted-foreground/60 hover:text-foreground hover:bg-secondary/80',
          'transition-all duration-200'
        )}
        aria-label={isMaximized ? 'Restore' : 'Maximize'}
        title={isMaximized ? 'Restore' : 'Maximize'}
      >
        {isMaximized ? <Copy className="h-3 w-3" /> : <Square className="h-3.5 w-3.5" />}
      </button>

      {/* Close */}
      <button
        onClick={onClose}
        className={cn(
          'flex h-7 w-7 items-center justify-center rounded-lg',
          'text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10',
          'transition-all duration-200'
        )}
        aria-label="Close"
        title="Close"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}