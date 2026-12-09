/**
 * SOLO LEVELING - Milestones Component
 *
 * Displays a grid of milestones with unlock status, progress,
 * and rewards. Supports filtering and animated reveals.
 *
 * @example
 * <Milestones />
 * <Milestones showRewards={true} />
 */

import type { FC } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, CheckCircle2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { Milestone } from '@/modules/player/types'

export interface MilestonesProps {
  /** Milestones to display */
  milestones: Milestone[]
  /** Optional className */
  className?: string
}

/**
 * Animated milestone grid.
 */
export const Milestones: FC<MilestonesProps> = ({
  milestones,
  className
}) => {
  const unlocked = milestones.filter((m) => m.unlocked)
  const locked = milestones.filter((m) => !m.unlocked)

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {unlocked.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-emerald-400">Unlocked</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <AnimatePresence>
              {unlocked.map((milestone, index) => (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex flex-col items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-center"
                >
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <p className="text-sm font-medium">{milestone.name}</p>
                  <p className="text-xs text-muted-foreground">{milestone.description}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {locked.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Locked</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {locked.map((milestone) => (
              <div
                key={milestone.id}
                className="flex flex-col items-center gap-1 rounded-lg border border-border/30 bg-secondary/20 p-3 text-center opacity-70"
              >
                <Lock className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm font-medium">{milestone.name}</p>
                <p className="text-xs text-muted-foreground">{milestone.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
