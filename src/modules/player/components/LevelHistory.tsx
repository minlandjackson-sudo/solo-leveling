/**
 * SOLO LEVELING - LevelHistory Component
 *
 * Displays a scrollable list of level-up events with timestamps,
 * level changes, and XP gained. Animated entries with history context.
 *
 * @example
 * <LevelHistory />
 * <LevelHistory limit={20} />
 */

import type { FC } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUp, Crown } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { LevelHistoryEntry } from '@/modules/player/types'

export interface LevelHistoryProps {
  /** History entries to display */
  entries: LevelHistoryEntry[]
  /** Max entries to show */
  limit?: number
  /** Optional className */
  className?: string
}

/**
 * Animated level history list.
 */
export const LevelHistory: FC<LevelHistoryProps> = ({
  entries,
  limit = 50,
  className
}) => {
  const visible = entries.slice(0, limit)

  if (visible.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-8 text-muted-foreground', className)}>
        <ArrowUp className="mb-2 h-8 w-8 opacity-50" />
        <p className="text-sm">No level-ups yet</p>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <AnimatePresence initial={false}>
        {visible.map((entry, index) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ delay: index * 0.03, duration: 0.2 }}
            className={cn(
              'flex items-center gap-3 rounded-lg border border-border/30 bg-secondary/20 px-4 py-2.5',
              'hover:border-border/60 hover:bg-secondary/40 transition-colors'
            )}
          >
            <div className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold',
              entry.isPrestige ? 'bg-purple-500/10 text-purple-400' : 'bg-primary/10 text-primary'
            )}>
              {entry.isPrestige ? (
                <Crown className="h-4 w-4" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {entry.isPrestige ? (
                  <>Prestige Level {entry.previousLevel} → {entry.newLevel}</>
                ) : (
                  <>Level {entry.previousLevel} → {entry.newLevel}</>
                )}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                +{entry.xpGained.toLocaleString()} XP
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className={cn(
                'text-sm font-bold tabular-nums',
                entry.levelsGained > 1 ? 'text-amber-400' : 'text-emerald-400'
              )}>
                +{entry.levelsGained} {entry.levelsGained === 1 ? 'level' : 'levels'}
              </p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
