/**
 * SOLO LEVELING - AchievementsOverview Component
 *
 * Summary header for the achievements page: overall completion, coins
 * earned, XP earned, and recent unlocks. Optionally renders category
 * filter tabs.
 *
 * @example
 * ```tsx
 * <AchievementsOverview
 *   unlockedCount={5}
 *   totalCount={34}
 *   coins={120}
 *   totalXPEarned={500}
 *   recentUnlocks={[...]}
 * />
 * ```
 */

import type { FC } from 'react'
import { Trophy, Coins, Zap, Clock, CheckCircle2 } from 'lucide-react'
import type { AchievementUnlockEvent } from '../types'

export interface AchievementsOverviewProps {
  /** Number of unlocked achievements */
  unlockedCount: number
  /** Total number of achievements */
  totalCount: number
  /** Coin wallet balance */
  coins: number
  /** Total XP earned from achievements */
  totalXPEarned: number
  /** Most recent unlock events (newest first) */
  recentUnlocks: AchievementUnlockEvent[]
  /** Optional class name override */
  className?: string
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return iso
  }
}

/**
 * Top-level summary strip for the achievements page.
 */
export const AchievementsOverview: FC<AchievementsOverviewProps> = ({
  unlockedCount,
  totalCount,
  coins,
  totalXPEarned,
  recentUnlocks,
  className
}) => {
  const completionPercent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0

  return (
    <div className={className}>
      {/* Primary stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/60 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Unlocked</p>
            <p className="text-lg font-bold tabular-nums text-foreground">
              {unlockedCount}
              <span className="text-sm font-medium text-muted-foreground">/{totalCount}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/60 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-500/10 text-amber-500">
            <Coins className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Coins</p>
            <p className="text-lg font-bold tabular-nums text-foreground">{coins}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/60 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">XP Earned</p>
            <p className="text-lg font-bold tabular-nums text-foreground">{totalXPEarned}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/60 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-500">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Complete</p>
            <p className="text-lg font-bold tabular-nums text-foreground">{completionPercent}%</p>
          </div>
        </div>
      </div>

      {/* Recent unlocks */}
      {recentUnlocks.length > 0 && (
        <div className="mt-4 rounded-lg border border-border/60 bg-card/60 p-4">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Recent Unlocks
          </h3>
          <div className="flex flex-wrap gap-2">
            {recentUnlocks.slice(0, 8).map((event) => (
              <span
                key={`${event.achievement.id}-${event.unlockedAt}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-secondary/40 px-2.5 py-1 text-[11px] text-muted-foreground"
              >
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                {event.achievement.title}
                <span className="text-muted-foreground/60">· {formatDate(event.unlockedAt)}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

