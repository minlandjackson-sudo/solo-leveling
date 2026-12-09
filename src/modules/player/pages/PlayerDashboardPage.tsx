/**
 * Ascendant - PlayerDashboardPage
 *
 * Main player overview page showing profile card, stats grid,
 * level progress, and recent activity. Integrates all the new
 * profile components.
 *
 * Route: /player
 */

import type { FC } from 'react'
import { PlayerProfileCard } from '../components'

/**
 * Dashboard page for the player module.
 * Features the full profile card with view/edit and level progress.
 */
const PlayerDashboardPage: FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">Who you are, and who you&rsquo;re becoming.</p>
      </div>

      {/* Profile Card — View/Edit with empty state */}
      <PlayerProfileCard showLevel showRank />
    </div>
  )
}

export default PlayerDashboardPage
