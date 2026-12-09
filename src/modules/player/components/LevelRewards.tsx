/**
 * SOLO LEVELING - LevelRewards Component
 *
 * Displays available and claimed rewards tied to level progression.
 * Supports claiming rewards and animated reveals.
 *
 * @example
 * <LevelRewards />
 * <LevelRewards rewards={rewards} onClaim={(id) => console.log(id)} />
 */

import type { FC } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Gift, CheckCircle2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { LevelReward } from '@/modules/player/types'

export interface LevelRewardsProps {
  /** Rewards to display */
  rewards: LevelReward[]
  /** Callback when a reward is claimed */
  onClaim?: (id: string) => void
  /** Optional className */
  className?: string
}

/**
 * Animated level rewards list.
 */
export const LevelRewards: FC<LevelRewardsProps> = ({
  rewards,
  onClaim,
  className
}) => {
  const available = rewards.filter((r) => !r.claimed)
  const claimed = rewards.filter((r) => r.claimed)

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {available.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-amber-400">Available</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <AnimatePresence>
              {available.map((reward, index) => (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex flex-col items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-center"
                >
                  <Gift className="h-5 w-5 text-amber-400" />
                  <p className="text-sm font-medium">{reward.name}</p>
                  <p className="text-xs text-muted-foreground">{reward.description}</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onClaim?.(reward.id)}
                    className="mt-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-400 hover:bg-amber-500/30"
                  >
                    Claim
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {claimed.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Claimed</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {claimed.map((reward) => (
              <div
                key={reward.id}
                className="flex flex-col items-center gap-1 rounded-lg border border-border/30 bg-secondary/20 p-3 text-center opacity-70"
              >
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <p className="text-sm font-medium">{reward.name}</p>
                <p className="text-xs text-muted-foreground">{reward.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
