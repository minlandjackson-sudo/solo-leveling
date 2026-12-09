/**
 * SOLO LEVELING - XPHistory Component
 *
 * Displays a scrollable list of XP transactions with period context,
 * source icons, and formatted amounts. Provides filtering by period.
 *
 * @example
 * <XPHistory limit={20} />
 * <XPHistory period="week" />
 */

import type { FC } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ScrollText, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { XPHistoryEntry, XPPeriodSummary } from '@/modules/player/types'
import { formatXP } from '@/modules/player/utils'

export interface XPHistoryProps {
  /** Transactions to display (with optional period context) */
  entries: XPHistoryEntry[]
  /** Optional period summary for the header */
  summary?: XPPeriodSummary
  /** Max entries to show */
  limit?: number
  /** Optional className */
  className?: string
}

const PERIOD_COLORS = {
  day: 'text-emerald-400',
  week: 'text-sky-400',
  month: 'text-purple-400',
  all: 'text-muted-foreground'
} as const

const PERIOD_BG = {
  day: 'bg-emerald-500/10',
  week: 'bg-sky-500/10',
  month: 'bg-purple-500/10',
  all: 'bg-muted/10'
} as const

/**
 * Animated XP history list with period badges and source tracking.
 */
export const XPHistory: FC<XPHistoryProps> = ({
  entries,
  summary,
  limit = 50,
  className
}) => {
  const visible = entries.slice(0, limit)

  if (visible.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-8 text-muted-foreground', className)}>
        <ScrollText className="mb-2 h-8 w-8 opacity-50" />
        <p className="text-sm">No XP history yet</p>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col', className)}>
      {summary && (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-border/50 bg-secondary/30 px-4 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">{summary.label}</p>
            <p className="text-lg font-bold tabular-nums text-primary">
              +{formatXP(summary.totalXP)} XP
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {visible.map((entry, index) => (
            <motion.div
              key={entry.transaction.id}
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
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase',
                entry.transaction.amount >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
              )}>
                {entry.transaction.amount >= 0 ? '+' : ''}
                {entry.transaction.amount > 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium">
                    {entry.transaction.source.name}
                  </p>
                  <span className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider',
                    PERIOD_COLORS[entry.period],
                    PERIOD_BG[entry.period]
                  )}>
                    {entry.period}
                  </span>
                </div>
                {entry.transaction.reason && (
                  <p className="truncate text-xs text-muted-foreground">
                    {entry.transaction.reason}
                  </p>
                )}
              </div>

              <div className="shrink-0 text-right">
                <p className={cn(
                  'text-sm font-bold tabular-nums',
                  entry.transaction.amount >= 0 ? 'text-emerald-400' : 'text-red-400'
                )}>
                  {entry.transaction.amount >= 0 ? '+' : ''}{formatXP(Math.abs(entry.transaction.amount))}
                </p>
                <p className="text-[10px] text-muted-foreground tabular-nums">
                  x{entry.transaction.multiplier.toFixed(1)}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
