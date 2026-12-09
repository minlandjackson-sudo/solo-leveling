/**
 * SOLO LEVELING - Top Bar Quick Actions Component
 *
 * Quick action buttons for common tasks like adding a quest,
 * starting a focus session, or creating a journal entry.
 */

import { Plus, Target, ScrollText, Swords, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/cn'
import { useState, useRef, useEffect } from 'react'

interface QuickAction {
  id: string
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  shortcut?: string
  onClick: () => void
}

interface TopBarQuickActionsProps {
  /** Custom quick actions */
  actions?: QuickAction[]
  /** Callback when any action is triggered */
  onAction?: (actionId: string) => void
}

const DEFAULT_ACTIONS: QuickAction[] = [
  {
    id: 'new-quest',
    label: 'New Quest',
    description: 'Create a new daily or weekly quest',
    icon: Swords,
    shortcut: '⌘N',
    onClick: () => {}
  },
  {
    id: 'focus-session',
    label: 'Focus Session',
    description: 'Start a focused work session',
    icon: Target,
    shortcut: '⌘⇧F',
    onClick: () => {}
  },
  {
    id: 'journal-entry',
    label: 'Journal Entry',
    description: 'Write a new journal entry',
    icon: ScrollText,
    shortcut: '⌘⇧J',
    onClick: () => {}
  },
  {
    id: 'quick-action',
    label: 'Quick Action',
    description: 'Quick action placeholder',
    icon: Sparkles,
    shortcut: '⌘⇧A',
    onClick: () => {}
  }
]

export function TopBarQuickActions({
  actions = DEFAULT_ACTIONS,
  onAction
}: TopBarQuickActionsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handleAction = (action: QuickAction) => {
    action.onClick()
    onAction?.(action.id)
    setIsOpen(false)
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-lg',
          'text-muted-foreground hover:text-foreground hover:bg-secondary/80',
          'transition-all duration-200',
          isOpen && 'bg-secondary text-foreground'
        )}
        aria-label="Quick actions"
        title="Quick actions"
      >
        <Plus className="h-4 w-4" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-lg border border-border/50 bg-popover shadow-xl"
          >
            <div className="border-b border-border/30 px-3 py-2">
              <span className="text-xs font-semibold text-foreground">Quick Actions</span>
            </div>
            <div className="py-1">
              {actions.map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleAction(action)}
                  className="flex w-full items-center gap-3 px-3 py-2.5 transition-colors duration-150 hover:bg-secondary/50"
                >
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <action.icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-xs font-medium text-foreground">{action.label}</p>
                    <p className="text-[10px] text-muted-foreground/70">{action.description}</p>
                  </div>
                  {action.shortcut && (
                    <kbd className="flex-shrink-0 rounded border border-border/40 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground/50">
                      {action.shortcut}
                    </kbd>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}