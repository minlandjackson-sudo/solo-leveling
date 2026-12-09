/**
 * Ascendant - Home dashboard.
 */

import { PlayerDashboardPage } from '@/modules/player/pages'

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back. Keep climbing.</p>
      </div>
      <PlayerDashboardPage />
    </div>
  )
}
