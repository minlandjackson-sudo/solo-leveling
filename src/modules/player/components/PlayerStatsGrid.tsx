/**
 * SOLO LEVELING - PlayerStatsGrid Component
 *
 * Displays the player's core attributes in a grid layout:
 * Strength, Agility, Vitality, Intelligence, Perception.
 *
 * TODO: Implement stat bars with hover details and attribute point controls.
 *
 * @example
 * ```tsx
 * <PlayerStatsGrid />
 * ```
 */

import type { FC } from 'react'

export interface PlayerStatsGridProps {
  /** Optional class name override */
  className?: string
  /** Whether to show the attribute point allocation controls */
  editable?: boolean
}

/**
 * Placeholder component for the player stats grid.
 */
export const PlayerStatsGrid: FC<PlayerStatsGridProps> = ({
  className
}) => {
  return (
    <div className={className}>
      <p className="text-sm text-muted-foreground">
        Player Stats — Coming Soon
      </p>
    </div>
  )
}
