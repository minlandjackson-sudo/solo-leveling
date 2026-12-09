/**
 * SOLO LEVELING - PlayerRankBadge Component
 *
 * Displays the player's current rank as a colored badge.
 * All visual properties (color, icon, animation) come from
 * the rank configuration. No UI colors are hardcoded.
 *
 * @example
 * <PlayerRankBadge rankId="s-rank" />
 * <PlayerRankBadge rankId="monarch" size="lg" />
 */

import type { FC } from 'react'
import { Shield, Crown, Star, Zap, Flame, Sparkles, Trophy, Award, Medal, Gem, Sun } from 'lucide-react'
import { cn } from '@/utils/cn'
import { PLAYER_RANKS } from '../constants'
import type { RankAnimation } from '../types'

export interface PlayerRankBadgeProps {
  /** Rank identifier (e.g. 's-rank', 'monarch') */
  rankId: string
  /** Badge size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Optional class name override */
  className?: string
}

const SIZE_STYLES = {
  sm: 'gap-1 px-2 py-0.5 text-xs',
  md: 'gap-1.5 px-3 py-1 text-sm',
  lg: 'gap-2 px-4 py-1.5 text-base'
} as const

const ICON_SIZES = {
  sm: 'h-3 w-3',
  md: 'h-3.5 w-3.5',
  lg: 'h-4 w-4'
} as const

const RANK_ICONS = {
  shield: Shield,
  crown: Crown,
  star: Star,
  zap: Zap,
  flame: Flame,
  sparkles: Sparkles,
  trophy: Trophy,
  award: Award,
  medal: Medal,
  gem: Gem,
  sun: Sun
} as const

const ANIMATION_CLASSES: Record<RankAnimation, string> = {
  none: '',
  'glow-pulse': 'animate-glow-pulse',
  float: 'animate-float',
  'pulse-border': 'rank-pulse-border',
  shimmer: 'rank-shimmer',
  breathe: 'animate-breathe'
}

/**
 * Colored rank badge with the player's current hunter rank.
 * Driven entirely by PLAYER_RANKS configuration.
 */
export const PlayerRankBadge: FC<PlayerRankBadgeProps> = ({
  rankId,
  size = 'md',
  className
}) => {
  const rank = PLAYER_RANKS.find((r) => r.id === rankId)
  const hsl = rank?.rankColor ?? '0 0% 65%'
  const name = rank?.name ?? 'Unknown'
  const animation = rank?.rankAnimation ?? 'none'
  const theme = rank?.rankTheme ?? 'muted'

  const Icon = rank?.badge?.icon ? RANK_ICONS[rank.badge.icon as keyof typeof RANK_ICONS] ?? Shield : Shield
  const label = rank?.badge?.label ?? name
  const isShimmer = animation === 'shimmer'

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-semibold uppercase tracking-wide',
        ANIMATION_CLASSES[animation],
        SIZE_STYLES[size],
        className
      )}
      style={{
        color: `hsl(${hsl})`,
        borderColor: `hsl(${hsl} / 0.4)`,
        ...(isShimmer ? {} : { backgroundColor: `hsl(${hsl} / 0.1)` }),
        boxShadow: `0 0 12px hsl(${hsl} / 0.2)`,
        ['--rank-color' as string]: hsl
      }}
      data-rank-theme={theme}
      title={`${name} (Level ${rank?.minLevel ?? 1}+)`}
    >
      <Icon className={ICON_SIZES[size]} />
      {label}
    </span>
  )
}
