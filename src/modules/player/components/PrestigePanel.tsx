/**
 * SOLO LEVELING - PrestigePanel Component
 *
 * Displays prestige information and allows the player to prestige
 * when requirements are met. Shows prestige level, bonuses, and
 * animated prestige action.
 *
 * @example
 * <PrestigePanel />
 * <PrestigePanel onPrestige={() => console.log('prestige!')} />
 */

import type { FC } from 'react'
import { motion } from 'framer-motion'
import { Crown, Zap, RefreshCw } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { PrestigeState } from '@/modules/player/types'

export interface PrestigePanelProps {
  /** Current prestige state */
  prestige: PrestigeState
  /** Current player level */
  level: number
  /** Whether prestige is available */
  canPrestige?: boolean
  /** Callback when prestige is triggered */
  onPrestige?: () => void
  /** Optional className */
  className?: string
}

/**
 * Animated prestige panel.
 */
export const PrestigePanel: FC<PrestigePanelProps> = ({
  prestige,
  level,
  canPrestige = false,
  onPrestige,
  className
}) => {
  const effectiveBonus = Math.round((prestige.bonusMultiplier - 1) * 100)

  return (
    <div className={cn('flex flex-col gap-3 rounded-lg border border-border/50 bg-secondary/30 p-4', className)}>
      <div className="flex items-center gap-2">
        <Crown className="h-5 w-5 text-purple-400" />
        <h3 className="text-sm font-semibold">Prestige</h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-secondary/50 p-3 text-center">
          <p className="text-xs text-muted-foreground">Prestige Level</p>
          <p className="text-xl font-bold tabular-nums text-purple-400">
            {prestige.level}
          </p>
        </div>
        <div className="rounded-lg bg-secondary/50 p-3 text-center">
          <p className="text-xs text-muted-foreground">XP Bonus</p>
          <p className="text-xl font-bold tabular-nums text-amber-400">
            +{effectiveBonus}%
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-sm">Effective Bonus</span>
        </div>
        <span className="text-sm font-bold tabular-nums">
          x{prestige.bonusMultiplier.toFixed(2)}
        </span>
      </div>

      <motion.button
        whileHover={{ scale: canPrestige ? 1.02 : 1 }}
        whileTap={{ scale: canPrestige ? 0.98 : 1 }}
        onClick={onPrestige}
        disabled={!canPrestige}
        className={cn(
          'flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors',
          canPrestige
            ? 'cursor-pointer bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
            : 'cursor-not-allowed bg-muted/50 text-muted-foreground'
        )}
      >
        <RefreshCw className="h-4 w-4" />
        {canPrestige ? 'Prestige Now' : `Reach Level ${level} to Prestige`}
      </motion.button>
    </div>
  )
}
