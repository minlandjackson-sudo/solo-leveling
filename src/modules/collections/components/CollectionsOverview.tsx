/**
 * SOLO LEVELING - CollectionsOverview Component
 *
 * Summary stats for the collections page: overall progress bar and
 * per-category progress chips.
 */
import type { FC } from 'react'
import { Trophy, Star, CheckCircle2 } from 'lucide-react'
import type { CollectionProgress } from '../types'
import { COLLECTION_CATEGORIES } from '../constants'

export interface CollectionsOverviewProps {
  /** Overall collection progress */
  progress: CollectionProgress
}

/**
 * Overview stats for collections.
 */
export const CollectionsOverview: FC<CollectionsOverviewProps> = ({ progress }) => {
  const { unlockedCount, totalItems, favoriteCount, completionPercent, byCategory } = progress

  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4">
      {/* Overall stats */}
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <span className="text-muted-foreground">Unlocked</span>
          <span className="font-semibold text-foreground">
            {unlockedCount}/{totalItems}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Star className="h-4 w-4 text-amber-400" />
          <span className="text-muted-foreground">Favorites</span>
          <span className="font-semibold text-foreground">{favoriteCount}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Trophy className="h-4 w-4 text-primary" />
          <span className="text-muted-foreground">Completion</span>
          <span className="font-semibold text-foreground">{completionPercent}%</span>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/50">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${completionPercent}%` }}
        />
      </div>

      {/* Per-category progress */}
      <div className="flex flex-wrap gap-2">
        {COLLECTION_CATEGORIES.map((cat) => {
          const stat = byCategory[cat.id]
          if (!stat || stat.total === 0) return null
          const pct = Math.round((stat.unlocked / stat.total) * 100)
          return (
            <div
              key={cat.id}
              className="flex items-center gap-1.5 rounded-full bg-secondary/40 px-2.5 py-1 text-[11px]"
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: `hsl(${cat.color})` }}
              />
              <span className="font-medium text-foreground">{cat.name}</span>
              <span className="text-muted-foreground">
                {stat.unlocked}/{stat.total} · {pct}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}