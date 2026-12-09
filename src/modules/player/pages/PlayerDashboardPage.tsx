/**
 * SOLO LEVELING - PlayerDashboardPage
 *
 * Main player overview page showing profile card, stats grid,
 * level progress, and recent activity. Integrates all the new
 * profile components.
 *
 * Route: /player
 */

import type { FC } from 'react'
import { PlayerProfileCard, PlayerStatsGrid } from '../components'

/**
 * Dashboard page for the player module.
 * Features the full profile card with view/edit, stats grid,
 * and level progress.
 */
const PlayerDashboardPage: FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Player Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your character, stats, and progression.
        </p>
      </div>

      {/* Profile Card — View/Edit with empty state */}
      <PlayerProfileCard showLevel showRank />

      {/* Stats Grid */}
      <div className="rounded-lg border border-border/40 bg-card/50 p-5">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Core Attributes</h2>
        <PlayerStatsGrid editable />
      </div>
    </div>
  )
}

export default PlayerDashboardPage
