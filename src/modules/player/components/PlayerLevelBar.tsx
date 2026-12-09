/**
 * SOLO LEVELING - PlayerLevelBar Component
 *
 * Horizontal progress bar showing the player's XP progress
 * toward the next level. Automatically reads from the leveling
 * store by default, or accepts override props.
 *
 * The bar is animated with framer-motion and tinted with the
 * player's current rank color (E-Rank gray → Shadow Monarch purple).
 *
 * @example
 * 
```tsx
 * <PlayerLevelBar />
 * // With overrides
 * <PlayerLevelBar level={5} progress={0.75} />
 * 
```
 */

import type { FC } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { useLeveling } from '../hooks/useLeveling'
import { levelingService } from '../services/leveling-service'
import { formatLevelOrdinal, formatProgress, formatXP } from '../utils/format'

export interface PlayerLevelBarProps {
  /** Current level (overrides store) */
  level?: number
  /** Progress toward next level 0–1 (overrides store) */
  progress?: number
  /** Optional class name override */
  className?: string
}

/**
 * Animated level XP progress bar.
 *
 * Reads level/progress from the leveling store by default so it
 * stays in sync with XP awards. Optional `level`/`progress` props
 * override the store for static / preview usage.
 */
export const PlayerLevelBar: FC<PlayerLevelBarProps> = ({
  level: levelOverride,
  progress: progressOverride,
  className
}) => {
  const { level: storeLevel, levelInfo } = useLeveling()

  // Resolve display values: props override store
  const level = levelOverride ?? storeLevel
  const clampedProgress = Math.max(0, Math.min(1, progressOverride ?? levelInfo.progress))

  // Rank color for the bar
  const rank = levelingService.getRankForLevel(level)
  const barColor = rank?.rankColor ?? '0 0% 65%'

  const isMaxLevel = levelInfo.isMaxLevel || level >= 100

  // Numeric labels
  const xpToNextLevel = isMaxLevel ? 0 : levelInfo.xpToNextLevel
  const percentageLabel = isMaxLevel ? 'MAX' : formatProgress(clampedProgress, 0)

  return (
    <div className={cn('select-none', className)}>
      {/* Label row */}
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span
          className="text-xs font-semibold tabular-nums"
          style={{ color: `hsl(${barColor})` }}
        >
          Level {formatLevelOrdinal(level)}
        </span>
        <span className="text-[10px] font-medium tabular-nums text-muted-foreground/70">
          {isMaxLevel ? (
            'MAX LEVEL'
          ) : (
            <>
              {formatXP(levelInfo.currentLevelXP)} / {formatXP(xpToNextLevel)} · {percentageLabel}
            </>
          )}
        </span>
      </div>

      {/* Bar track */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/50">
        <motion.div
          className="h-full rounded-full"
          style={{
            backgroundColor: `hsl(${barColor})`,
            boxShadow: `0 0 8px hsl(${barColor} / 0.4)`
          }}
          initial={{ width: '0%' }}
          animate={{ width: isMaxLevel ? '100%' : `${clampedProgress * 100}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  )
}
