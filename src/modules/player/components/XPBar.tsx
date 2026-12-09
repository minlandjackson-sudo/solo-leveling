/**
 * SOLO LEVELING - XPBar Component
 *
 * Animated XP progress bar showing current XP toward the next level.
 * Displays level progress with animated fill, period summaries,
 * and visual level advancement indicators.
 *
 * Integrates with the XP store by default, or accepts override props.
 *
 * @example
 * <XPBar />
 * <XPBar showDetails={false} size="sm" />
 * <XPBar currentXP={500} xpRequired={1000} level={5} />
 */

import type { FC } from 'react'
import { motion } from 'framer-motion'
import { Zap, ChevronUp } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useXP } from '../hooks'
import { levelingService } from '../services'
import { formatXP, formatLevelOrdinal } from '../utils'

export interface XPBarProps {
  /** Override current XP (defaults to store) */
  currentXP?: number
  /** Override XP required for next level (defaults to computed) */
  xpRequired?: number
  /** Override current level (defaults to computed) */
  level?: number
  /** Show detailed labels and stats */
  showDetails?: boolean
  /** Bar size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Optional class name override */
  className?: string
}

const SIZE_STYLES = {
  sm: 'h-1.5 text-xs',
  md: 'h-2.5 text-sm',
  lg: 'h-3.5 text-base'
} as const

const LABEL_SIZES = {
  sm: 'text-[10px]',
  md: 'text-xs',
  lg: 'text-sm'
} as const

/**
 * Animated XP progress bar with level advancement visualization.
 *
 * Reads from the XP store by default for reactive updates.
 * Supports prop overrides for static/preview usage.
 */
export const XPBar: FC<XPBarProps> = ({
  currentXP: currentXPOverride,
  xpRequired: xpRequiredOverride,
  level: levelOverride,
  showDetails = true,
  size = 'md',
  className
}) => {
  const { currentXP: storeXP, levelProgress, currentLevel: storeLevel } = useXP()

  const currentXP = currentXPOverride ?? storeXP
  const level = levelOverride ?? storeLevel
  const progress = levelProgress.percentage / 100
  const required = xpRequiredOverride ?? levelProgress.required
  const currentLevelXP = levelProgress.current

  const rank = levelingService.getRankForLevel(level)
  const barColor = rank?.rankColor ?? '0 0% 65%'
  const isMaxLevel = level >= 100

  const percentageLabel = isMaxLevel ? 'MAX LEVEL' : `${Math.round(levelProgress.percentage)}%`
  const remainingXP = isMaxLevel ? 0 : Math.max(0, required - currentLevelXP)

  return (
    <div className={cn('select-none', className)}>
      {showDetails && (
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Zap className={cn('text-primary', LABEL_SIZES[size])} />
            <span className={cn('font-semibold tabular-nums', LABEL_SIZES[size])}>
              {formatXP(currentXP)} / {formatXP(required)} XP
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!isMaxLevel && remainingXP > 0 && (
              <span className={cn('text-muted-foreground', LABEL_SIZES[size])}>
                {formatXP(remainingXP)} to next level
              </span>
            )}
            <span className={cn('font-bold tabular-nums', LABEL_SIZES[size])} style={{ color: `hsl(${barColor})` }}>
              {isMaxLevel ? (
                'MAX'
              ) : (
                <>
                  Level {formatLevelOrdinal(level)}
                  <ChevronUp className="ml-0.5 inline h-3 w-3 opacity-60" />
                </>
              )}
            </span>
          </div>
        </div>
      )}

      <div className={cn('relative w-full overflow-hidden rounded-full bg-secondary/60', SIZE_STYLES[size])}>
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            backgroundColor: `hsl(${barColor})`,
            boxShadow: `0 0 ${size === 'lg' ? '12px' : size === 'md' ? '8px' : '4px'} hsl(${barColor} / 0.4)`
          }}
          initial={{ width: '0%' }}
          animate={{ width: isMaxLevel ? '100%' : `${Math.min(progress * 100, 100)}%` }}
          transition={{
            type: 'spring',
            stiffness: size === 'lg' ? 80 : size === 'md' ? 120 : 150,
            damping: size === 'lg' ? 15 : size === 'md' ? 20 : 25
          }}
        />

        {showDetails && !isMaxLevel && (
          <motion.div
            className="absolute inset-y-0 flex items-center justify-end pr-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <span className={cn('font-medium tabular-nums text-white/90 drop-shadow-md', LABEL_SIZES[size])}>
              {percentageLabel}
            </span>
          </motion.div>
        )}
      </div>

      {showDetails && (
        <div className="mt-1 flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground/70">
            {isMaxLevel ? 'Maximum level reached' : `${formatXP(currentLevelXP)} of ${formatXP(required)} XP`}
          </span>
        </div>
      )}
    </div>
  )
}
